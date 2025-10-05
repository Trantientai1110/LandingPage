const { pool } = require('../config/database');

// Lấy tất cả FAQs
const getFAQs = async (req, res) => {
  try {
    const [faqs] = await pool.query('SELECT * FROM faqs ORDER BY created_at DESC');
    res.json({
      success: true,
      message: 'Lấy danh sách FAQs thành công!',
      data: faqs
    });
  } catch (error) {
    console.error('Lỗi khi lấy FAQs:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo FAQ mới
const createFAQ = async (req, res) => {
  try {
    const { question, answer } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp câu hỏi và câu trả lời.'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO faqs (question, answer, nguoidung_id) VALUES (?, ?, ?)',
      [question, answer, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo FAQ thành công!',
      data: { id: result.insertId, question, answer }
    });
  } catch (error) {
    console.error('Lỗi khi tạo FAQ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật FAQ
const updateFAQ = async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp câu hỏi và câu trả lời.'
      });
    }

    const [result] = await pool.query(
      'UPDATE faqs SET question = ?, answer = ? WHERE id = ?',
      [question, answer, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'FAQ không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật FAQ thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật FAQ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa FAQ
const deleteFAQ = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [result] = await pool.query('DELETE FROM faqs WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'FAQ không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa FAQ thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa FAQ:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ
};