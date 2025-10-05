const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');

// Lấy tất cả lợi ích
const getBenefits = async (req, res) => {
  try {
    const [benefits] = await pool.query('SELECT * FROM benefits ORDER BY created_at DESC');
    res.json({
      success: true,
      message: 'Lấy danh sách lợi ích thành công!',
      data: benefits
    });
  } catch (error) {
    console.error('Lỗi khi lấy danh sách lợi ích:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo lợi ích mới
const createBenefit = async (req, res) => {
  try {
    const { tencd, mota } = req.body;
    const nguoidungId = req.admin?.id;
    const file = req.file;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!tencd || !file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tên lợi ích và ảnh.'
      });
    }

    // Lưu ảnh vào thư mục public/b
    const imageName = `${Date.now()}-${file.originalname}`;
    const imagePath = path.join(__dirname, '../public/bImages', imageName);
    fs.writeFileSync(imagePath, file.buffer);

    const [result] = await pool.query(
      'INSERT INTO benefits (tencd, image, name, description, nguoidung_id) VALUES (?, ?, ?, ?, ?)',
      [tencd, `/bImages/${imageName}`, tencd, mota, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo lợi ích thành công!',
      data: { macd: result.insertId, tencd, image: `/bImages/${imageName}`, mota }
    });
  } catch (error) {
    console.error('Lỗi khi tạo lợi ích:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật lợi ích
const updateBenefit = async (req, res) => {
  try {
    const { macd } = req.params;
    const { tencd, mota } = req.body;
    const nguoidungId = req.admin?.id;
    const file = req.file;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!tencd) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tên lợi ích.'
      });
    }

    let imageUpdate = '';
    if (file) {
      // Lưu ảnh mới
      const imageName = `${Date.now()}-${file.originalname}`;
      const imagePath = path.join(__dirname, '../public/bImages', imageName);
      fs.writeFileSync(imagePath, file.buffer);
      imageUpdate = `, image = '/bImages/${imageName}'`;
    }

    const [result] = await pool.query(
      `UPDATE benefits SET tencd = ?, name = ?, description = ? ${imageUpdate} WHERE macd = ?`,
      [tencd, tencd, mota, macd]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Lợi ích không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật lợi ích thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật lợi ích:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa lợi ích
const deleteBenefit = async (req, res) => {
  try {
    const { macd } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.query('DELETE FROM benefits WHERE macd = ?', [macd]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Lợi ích không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa lợi ích thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa lợi ích:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getBenefits,
  createBenefit,
  updateBenefit,
  deleteBenefit // Export hàm deleteBenefit
};