const {pool} = require('../config/database');

const getAllFeatures = async (req, res) => {
  try {
    const [features] = await pool.execute(
      'SELECT * FROM features ORDER BY created_at DESC'
    );
    res.json({
      success: true,
      data: features
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

const createFeature = async (req, res) => {
  try {
    const { tentn } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    if (!tentn) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập tên tính năng.'
      });
    }

    const [result] = await db.execute(
      'INSERT INTO features (tentn) VALUES (?)',
      [tentn]
    );

    res.json({
      success: true,
      message: 'Tạo tính năng thành công!',
      data: {
        matn: result.insertId,
        tentn
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

const updateFeature = async (req, res) => {
  try {
    const { id } = req.params;
    const { tentn } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    if (!tentn) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập tên tính năng.'
      });
    }

    const [result] = await db.execute(
      'UPDATE features SET tentn = ? WHERE matn = ?',
      [tentn, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tính năng không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật tính năng thành công!'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

const deleteFeature = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.execute(
      'DELETE FROM features WHERE matn = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tính năng không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa tính năng thành công!'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getAllFeatures,
  createFeature,
  updateFeature,
  deleteFeature
};