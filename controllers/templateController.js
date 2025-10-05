// controllers/templateController.js
const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Lấy tất cả template
const getAllTemplates = async (req, res) => {
  try {
    const [templates] = await pool.query('SELECT * FROM templates ORDER BY created_at DESC');
    res.json({
      success: true,
      message: 'Lấy danh sách mẫu giao diện thành công!',
      data: templates
    });
  } catch (error) {
    console.error('Lỗi khi lấy mẫu giao diện:', error);
    res.status(500).json({ success: false, message: `Lỗi hệ thống: ${error.message}` });
  }
};

// Tạo template mới
const createTemplate = async (req, res) => {
  try {
    const { title, category, description, features, price } = req.body;
    const imageFile = req.file;

    if (!title || !category || !description || !features || !price || !imageFile) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin và chọn hình ảnh.' });
    }

    const uploadDir = path.join(__dirname, '../Uploads/templates');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const ext = path.extname(imageFile.originalname);
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = path.join(uploadDir, filename);

    fs.writeFileSync(filePath, imageFile.buffer);

    const image = `/Uploads/templates/${filename}`;
    const [result] = await pool.query(
      'INSERT INTO templates (title, category, image, description, features, price) VALUES (?, ?, ?, ?, ?, ?)',
      [title, category, image, description, JSON.stringify(features), price]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo mẫu giao diện thành công!',
      data: { id: result.insertId, title, category, image, description, features, price }
    });
  } catch (error) {
    console.error('Lỗi khi tạo mẫu giao diện:', error);
    res.status(500).json({ success: false, message: `Lỗi hệ thống: ${error.message}` });
  }
};

// Cập nhật template
const updateTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, description, features, price } = req.body;
    const imageFile = req.file;

    const [existing] = await pool.query('SELECT image FROM templates WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Mẫu không tồn tại.' });

    let image = existing[0].image;
    if (imageFile) {
      const uploadDir = path.join(__dirname, '../Uploads/templates');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

      const ext = path.extname(imageFile.originalname);
      const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, imageFile.buffer);

      image = `/Uploads/templates/${filename}`;

      const oldPath = path.join(__dirname, '..', existing[0].image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const [result] = await pool.query(
      'UPDATE templates SET title = ?, category = ?, image = ?, description = ?, features = ?, price = ? WHERE id = ?',
      [title, category, image, description, JSON.stringify(features), price, id]
    );

    res.json({ success: true, message: 'Cập nhật thành công!' });
  } catch (error) {
    console.error('Lỗi khi cập nhật mẫu giao diện:', error);
    res.status(500).json({ success: false, message: `Lỗi hệ thống: ${error.message}` });
  }
};

// Xóa template
const deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT image FROM templates WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Không tìm thấy mẫu.' });

    if (existing[0].image) {
      const oldPath = path.join(__dirname, '..', existing[0].image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    await pool.query('DELETE FROM templates WHERE id = ?', [id]);
    res.json({ success: true, message: 'Xóa mẫu giao diện thành công!' });
  } catch (error) {
    console.error('Lỗi khi xóa mẫu giao diện:', error);
    res.status(500).json({ success: false, message: `Lỗi hệ thống: ${error.message}` });
  }
};

module.exports = {
  getAllTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
};
