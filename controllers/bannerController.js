const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');

// Lấy tất cả banners
const getBanners = async (req, res) => {
  try {
    const [banners] = await pool.query('SELECT * FROM banners ORDER BY created_at DESC');
    res.json({
      success: true,
      message: 'Lấy danh sách banners thành công!',
      data: banners
    });
  } catch (error) {
    console.error('Lỗi khi lấy banners:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo banner mới
const createBanner = async (req, res) => {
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

    if (!title || !file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tiêu đề và ảnh.'
      });
    }

    // Lưu ảnh vào thư mục public/banners
    const imageName = `${Date.now()}-${file.originalname}`;
    const imagePath = path.join(__dirname, '../public/banners', imageName);
    fs.writeFileSync(imagePath, file.buffer);

    const [result] = await pool.query(
      'INSERT INTO banners (title, image, description, nguoidung_id) VALUES (?, ?, ?, ?)',
      [title, `/banners/${imageName}`, description, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo banner thành công!',
      data: { id: result.insertId, title, image: `/banners/${imageName}`, description }
    });
  } catch (error) {
    console.error('Lỗi khi tạo banner:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật banner
const updateBanner = async (req, res) => {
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
      const imagePath = path.join(__dirname, '../public/banners', imageName);
      fs.writeFileSync(imagePath, file.buffer);
      imageUpdate = `, image = '/banners/${imageName}'`;
    }

    const [result] = await pool.query(
      `UPDATE banners SET title = ?, description = ? ${imageUpdate} WHERE id = ?`,
      [title, description, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Banner không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật banner thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật banner:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa banner
const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.query('DELETE FROM banners WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Banner không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa banner thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa banner:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner
};