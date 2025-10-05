const { pool } = require('../config/database');

// Lấy tất cả gói giá
const getPricings = async (req, res) => {
  try {
    const [pricings] = await pool.query('SELECT * FROM pricing ORDER BY price ASC');
    res.json({
      success: true,
      message: 'Lấy danh sách gói giá thành công!', // Thêm message để nhất quán
      data: pricings
    });
  } catch (error) {
    console.error('Lỗi khi lấy gói giá:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo gói giá mới
const createPricing = async (req, res) => {
  try {
    const { name, price, description, features } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!name || !price || !description) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tên, giá và mô tả.'
      });
    }

    // Kiểm tra price là số nguyên dương
    if (!Number.isInteger(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Giá phải là một số nguyên dương.'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO pricing (name, price, description, features) VALUES (?, ?, ?, ?)',
      [name, Number(price), description, features]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo gói giá thành công!',
      data: { id: result.insertId, name, price: Number(price), description, features }
    });
  } catch (error) {
    console.error('Lỗi khi tạo gói giá:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật gói giá
const updatePricing = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description, features } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!name || !price || !description) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tên, giá và mô tả.'
      });
    }

    // Kiểm tra price là số nguyên dương
    if (!Number.isInteger(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Giá phải là một số nguyên dương.'
      });
    }

    const [result] = await pool.query(
      'UPDATE pricing SET name = ?, price = ?, description = ?, features = ? WHERE id = ?',
      [name, Number(price), description, features, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Gói giá không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật gói giá thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật gói giá:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa gói giá
const deletePricing = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.query('DELETE FROM pricing WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Gói giá không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa gói giá thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa gói giá:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getPricings,
  createPricing,
  updatePricing,
  deletePricing
};