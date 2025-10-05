const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database'); // Sử dụng pool thay vì db.execute

// Đăng nhập admin
const loginAdmin = async (req, res) => {
  const { email, matkhau } = req.body;

  if (!email || !matkhau) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp email và mật khẩu.'
    });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM nguoidung WHERE email = ?", [email]);
    const admin = rows[0];

    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: 'Không tìm thấy người dùng.' 
      });
    }

    const isValidPassword = await bcrypt.compare(matkhau, admin.matkhau);
    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false, 
        message: 'Mật khẩu không đúng.' 
      });
    }

      if (!['admin', 'editor'].includes(admin.vaitro)) {
      return res.status(403).json({
        success: false,
        message: 'Vai trò không hợp lệ.'
      });
    }

    const token = jwt.sign(
      {
        id: admin.mansd,
        email: admin.email,
        role: admin.vaitro
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Đăng nhập thành công',
      token: token,
      admin: {
        id: admin.mansd,
        email: admin.email,
        role: admin.vaitro
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi hệ thống' 
    });
  }
};
const getLoggedAdmin = async (req, res) => {
  try {
    const nguoidungId = req.admin?.id;

    // Kiểm tra xác thực
    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    // Kiểm tra vai trò
    if (!['admin', 'editor'].includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập.'
      });
    }

    // Truy vấn thông tin người dùng
    const [rows] = await pool.query(
      'SELECT mansd, email, vaitro FROM nguoidung WHERE mansd = ?',
      [nguoidungId]
    );
    const admin = rows[0];

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin người dùng.'
      });
    }

    // Trả về thông tin người dùng
    res.json({
      success: true,
      message: 'Lấy thông tin người dùng thành công!',
      data: admin
    });
  } catch (error) {
    console.error('Lỗi khi lấy thông tin người dùng:', error); // Ghi log lỗi
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  loginAdmin,
  getLoggedAdmin
};