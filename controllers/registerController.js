const { pool } = require('../config/database');

// Lấy tất cả đăng ký
const getAllRegisters = async (req, res) => {
  try {
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM registers'
    );
    const total = countResult[0].total;

    const [registers] = await pool.query(
      'SELECT * FROM registers ORDER BY ngaylap DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    res.json({
      success: true,
      message: 'Lấy danh sách đăng ký thành công!',
      data: registers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Lỗi khi lấy đăng ký:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo đăng ký mới
const  createRegister = async (req, res) => {
  try {
    const { full_name, email, phone, message } = req.body;

    if (!full_name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ họ tên, email và số điện thoại.'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Định dạng email không hợp lệ.'
      });
    }

    const isValidPhone = /^0\d{9}$/.test(phone);
    if (!isValidPhone) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại phải có 10 chữ số và bắt đầu bằng số 0.'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO registers (full_name, email, phone, message) VALUES (?, ?, ?, ?)',
      [full_name, email, phone, message]
    );

    res.status(201).json({
      success: true,
      message: 'Đăng ký tư vấn thành công!',
      data: {
        id: result.insertId,
        full_name,
        email,
        phone,
        message
      }
    });
  } catch (error) {
    console.error('Lỗi khi tạo đăng ký:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Lấy đăng ký theo ID
const getRegisterById = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [registers] = await pool.query(
      'SELECT * FROM registers WHERE id = ?',
      [id]
    );

    if (registers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đăng ký.'
      });
    }

    res.json({
      success: true,
      message: 'Lấy đăng ký thành công!',
      data: registers[0]
    });
  } catch (error) {
    console.error('Lỗi khi lấy đăng ký theo ID:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa đăng ký
const deleteRegister = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.query(
      'DELETE FROM registers WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đăng ký.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa đăng ký thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa đăng ký:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getAllRegisters,
  createRegister,
  getRegisterById,
  deleteRegister
};