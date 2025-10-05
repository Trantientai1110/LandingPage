const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');

// Lấy tất cả dịch vụ
const getServices = async (req, res) => {
  try {
    const [services] = await pool.query('SELECT * FROM services ORDER BY created_at DESC');
    res.json({
      success: true,
      message: 'Lấy danh sách dịch vụ thành công!',
      data: services
    });
  } catch (error) {
    console.error('Lỗi khi lấy dịch vụ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo dịch vụ mới
const createService = async (req, res) => {
  try {
    const { title, description } = req.body;
    const nguoidungId = req.admin?.id;
    const file = req.file;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tiêu đề.'
      });
    }

    let imagePath = null;
    if (file) {
      // Lưu ảnh vào thư mục public/services
      const imageName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(__dirname, '../public/services', imageName);
      fs.writeFileSync(filePath, file.buffer);
      imagePath = `/services/${imageName}`;
    }

    const [result] = await pool.query(
      'INSERT INTO services (title, image, description, nguoidung_id) VALUES (?, ?, ?, ?)',
      [title, imagePath, description, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo dịch vụ thành công!',
      data: { id: result.insertId, title, image: imagePath, description }
    });
  } catch (error) {
    console.error('Lỗi khi tạo dịch vụ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật dịch vụ
const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const nguoidungId = req.admin?.id;
    const file = req.file;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tiêu đề.'
      });
    }

    let imageUpdate = '';
    if (file) {
      // Lưu ảnh mới
      const imageName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(__dirname, '../public/services', imageName);
      fs.writeFileSync(filePath, file.buffer);
      imageUpdate = `, image = '/services/${imageName}'`;
    }

    const [result] = await pool.query(
      `UPDATE services SET title = ?, description = ? ${imageUpdate} WHERE id = ?`,
      [title, description, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Dịch vụ không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật dịch vụ thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật dịch vụ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa dịch vụ
const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.query('DELETE FROM services WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Dịch vụ không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa dịch vụ thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa dịch vụ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getServices,
  createService,
  updateService,
  deleteService
};