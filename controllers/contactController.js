const { pool } = require('../config/database');

// Lấy thông tin liên hệ
const getContactInfo = async (req, res) => {
  try {
    const [contacts] = await pool.query('SELECT * FROM contacts LIMIT 1');
    res.json({
      success: true,
      message: 'Lấy thông tin liên hệ thành công!', // Thêm message để nhất quán
      data: contacts[0] || {}
    });
  } catch (error) {
    console.error('Lỗi khi lấy thông tin liên hệ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật thông tin liên hệ
const updateContactInfo = async (req, res) => {
  try {
    const { title, address, phone, email, map_url } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!title || !address || !phone || !email) {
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

    const isValidPhone = /^0\d{9}$/.test(phone);
    if (!isValidPhone) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại phải có 10 chữ số và bắt đầu bằng số 0.'
      });
    }

    const [existing] = await pool.query('SELECT contact_id FROM contacts');
    if (existing.length > 0) {
      await pool.query(
        'UPDATE contacts SET title = ?, address = ?, phone = ?, email = ?, map_url = ? WHERE contact_id = ?',
        [title, address, phone, email, map_url, existing[0].contact_id]
      );
    } else {
      await pool.query(
        'INSERT INTO contacts (title, address, phone, email, map_url) VALUES (?, ?, ?, ?, ?)',
        [title, address, phone, email, map_url]
      );
    }

    res.json({
      success: true,
      message: 'Cập nhật thông tin liên hệ thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật thông tin liên hệ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getContactInfo,
  updateContactInfo
};