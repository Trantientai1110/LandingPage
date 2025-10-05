const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

// Lấy danh sách người dùng
const getUsers = async (req, res) => {
  try {
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const { search = '', order = 'DESC' } = req.query;
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const [users] = await pool.query(
      `SELECT mansd, tennsd, email, sdt, vaitro, created_at 
       FROM nguoidung 
       WHERE tennsd LIKE ? OR sdt LIKE ? OR email LIKE ? 
       ORDER BY created_at ${sortOrder}`,
      [`%${search}%`, `%${search}%`, `%${search}%`]
    );

    res.json({
      success: true,
      message: 'Lấy danh sách người dùng thành công!',
      data: users
    });
  } catch (error) {
    console.error('Lỗi khi lấy người dùng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo người dùng mới
const createUser = async (req, res) => {
  try {
    const { tennsd, email, sdt, matkhau, vaitro } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    if (!tennsd || !email || !sdt || !matkhau || !vaitro) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin.'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Định dạng email không hợp lệ.'
      });
    }

    const isValidPhone = /^0\d{9}$/.test(sdt);
    if (!isValidPhone) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại phải có 10 chữ số và bắt đầu bằng số 0.'
      });
    }

    if (!['admin', 'editor'].includes(vaitro)) {
      return res.status(400).json({
        success: false,
        message: 'Vai trò không hợp lệ.'
      });
    }

    const [emailCheck] = await pool.query(
      'SELECT mansd FROM nguoidung WHERE email = ?',
      [email]
    );
    if (emailCheck.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email này đã được sử dụng.'
      });
    }

    const [phoneCheck] = await pool.query(
      'SELECT mansd FROM nguoidung WHERE sdt = ?',
      [sdt]
    );
    if (phoneCheck.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại này đã được sử dụng.'
      });
    }

    const hashedPassword = await bcrypt.hash(matkhau, 10);

    const [result] = await pool.query(
      'INSERT INTO nguoidung (tennsd, email, sdt, matkhau, vaitro) VALUES (?, ?, ?, ?, ?)',
      [tennsd, email, sdt, hashedPassword, vaitro]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo người dùng thành công!',
      data: {
        mansd: result.insertId,
        tennsd,
        email,
        sdt,
        vaitro
      }
    });
  } catch (error) {
    console.error('Lỗi khi tạo người dùng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa người dùng
const deleteUser = async (req, res) => {
  try {
    const { mansd } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    if (!mansd) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu ID người dùng.'
      });
    }

    const [existing] = await pool.query(
      'SELECT mansd FROM nguoidung WHERE mansd = ?',
      [mansd]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Người dùng không tồn tại.'
      });
    }

    const [result] = await pool.query(
      'DELETE FROM nguoidung WHERE mansd = ?',
      [mansd]
    );

    res.json({
      success: true,
      message: 'Xóa người dùng thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa người dùng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getUsers,
  createUser,
  deleteUser
};