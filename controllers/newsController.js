const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Lấy tất cả tin tức
const getAllNews = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = parseInt(req.query.offset, 10) || 0;

    if (isNaN(limit) || isNaN(offset)) {
      return res.status(400).json({
        success: false,
        message: 'Limit và offset phải là số.'
      });
    }

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM news');
    const total = countResult[0].total;

    const [news] = await pool.query(
      `SELECT t.*, n.tennsd as tacgia_ten 
       FROM news t 
       LEFT JOIN nguoidung n ON t.tacgia = n.mansd 
       ORDER BY t.ngaylap DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.json({
      success: true,
      message: 'Lấy danh sách tin tức thành công!', // Thêm message để nhất quán
      data: news,
      pagination: {
        total,
        limit,
        offset,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Lỗi khi lấy tin tức:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Lấy tin tức theo ID
const getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    const [news] = await pool.query(
      `SELECT t.*, n.tennsd as tacgia_ten 
       FROM news t 
       LEFT JOIN nguoidung n ON t.tacgia = n.mansd 
       WHERE t.mattm = ?`,
      [id]
    );

    if (news.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tức.'
      });
    }

    res.json({
      success: true,
      message: 'Lấy tin tức thành công!',
      data: news[0]
    });
  } catch (error) {
    console.error('Lỗi khi lấy tin tức theo ID:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo tin tức mới
const createNews = async (req, res) => {
  try {
    const { tenttm, noidung } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!tenttm || !noidung || !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tiêu đề, nội dung và chọn ảnh.'
      });
    }

    const uploadDir = path.join(__dirname, '../Uploads/news');
    if (!fs.existsSync(uploadDir)) {
      try {
        fs.mkdirSync(uploadDir, { recursive: true }); // Tạo thư mục nếu chưa tồn tại
      } catch (err) {
        console.error('Lỗi khi tạo thư mục upload:', err);
        return res.status(500).json({
          success: false,
          message: 'Lỗi khi tạo thư mục lưu trữ.'
        });
      }
    }

    const ext = path.extname(req.file.originalname);
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = path.join(uploadDir, filename);

    try {
      fs.writeFileSync(filePath, req.file.buffer); // Ghi file vào thư mục
    } catch (err) {
      console.error('Lỗi khi ghi file:', err);
      return res.status(500).json({
        success: false,
        message: 'Lỗi khi lưu file ảnh.'
      });
    }

    const image = `/Uploads/news/${filename}`;
    const [result] = await pool.query(
      'INSERT INTO news (tenttm, noidung, image, tacgia) VALUES (?, ?, ?, ?)',
      [tenttm, noidung, image, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo tin tức thành công!',
      data: {
        mattm: result.insertId,
        tenttm,
        noidung,
        image,
        tacgia: nguoidungId
      }
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Lỗi tải file: ${error.message}` // Xử lý lỗi Multer
      });
    }
    console.error('Lỗi khi tạo tin tức:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật tin tức
const updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { tenttm, noidung } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!tenttm || !noidung) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tiêu đề và nội dung.'
      });
    }

    const [existing] = await pool.query('SELECT image FROM news WHERE mattm = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tức.'
      });
    }

    let image = existing[0].image;
    if (req.file) {
      const uploadDir = path.join(__dirname, '../Uploads/news');
      if (!fs.existsSync(uploadDir)) {
        try {
          fs.mkdirSync(uploadDir, { recursive: true }); // Tạo thư mục nếu chưa tồn tại
        } catch (err) {
          console.error('Lỗi khi tạo thư mục upload:', err);
          return res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo thư mục lưu trữ.'
          });
        }
      }

      const ext = path.extname(req.file.originalname);
      const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      const filePath = path.join(uploadDir, filename);

      try {
        fs.writeFileSync(filePath, req.file.buffer); // Ghi file mới
      } catch (err) {
        console.error('Lỗi khi ghi file:', err);
        return res.status(500).json({
          success: false,
          message: 'Lỗi khi lưu file ảnh.'
        });
      }

      image = `/Uploads/news/${filename}`;

      if (existing[0].image) {
        const oldPath = path.join(__dirname, '..', existing[0].image);
        if (fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath); // Xóa file ảnh cũ
          } catch (err) {
            console.error('Lỗi khi xóa file cũ:', err);
          }
        }
      }
    }

    const [result] = await pool.query(
      'UPDATE news SET tenttm = ?, noidung = ?, image = ? WHERE mattm = ?',
      [tenttm, noidung, image, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tức.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật tin tức thành công!'
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Lỗi tải file: ${error.message}` // Xử lý lỗi Multer
      });
    }
    console.error('Lỗi khi cập nhật tin tức:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa tin tức
const deleteNews = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [existing] = await pool.query('SELECT image FROM news WHERE mattm = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tức.'
      });
    }

    if (existing[0].image) {
      const oldPath = path.join(__dirname, '..', existing[0].image);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath); // Xóa file ảnh cũ
        } catch (err) {
          console.error('Lỗi khi xóa file cũ:', err);
        }
      }
    }

    const [result] = await pool.query(
      'DELETE FROM news WHERE mattm = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tức.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa tin tức thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa tin tức:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
};