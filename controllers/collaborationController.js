const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Lấy tất cả thông tin hợp tác
const getCollaborations = async (req, res) => {
  try {
    const [collaborations] = await pool.query('SELECT * FROM collaborations');
    res.json({
      success: true,
      message: 'Lấy danh sách hợp tác thành công!', // Thêm message để nhất quán
      data: collaborations
    });
  } catch (error) {
    console.error('Lỗi khi lấy hợp tác:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo thông tin hợp tác mới
const createCollaboration = async (req, res) => {
  try {
    const { title, content } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!title || !content || !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tiêu đề, nội dung và chọn ảnh.'
      });
    }

    const uploadDir = path.join(__dirname, '../Uploads/collaborations');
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

    const image = `/Uploads/collaborations/${filename}`;
    const [result] = await pool.query(
      'INSERT INTO collaborations (title, content, image, nguoidung_id) VALUES (?, ?, ?, ?)',
      [title, content, image, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo thông tin hợp tác thành công!',
      data: { id: result.insertId, title, content, image }
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Lỗi tải file: ${error.message}` // Xử lý lỗi Multer
      });
    }
    console.error('Lỗi khi tạo hợp tác:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật thông tin hợp tác
const updateCollaboration = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    const [existing] = await pool.query('SELECT image FROM collaborations WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Thông tin hợp tác không tồn tại.'
      });
    }

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tiêu đề và nội dung.'
      });
    }

    let image = existing[0].image;
    if (req.file) {
      const uploadDir = path.join(__dirname, '../Uploads/collaborations');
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

      image = `/Uploads/collaborations/${filename}`;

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
      'UPDATE collaborations SET title = ?, content = ?, image = ? WHERE id = ?',
      [title, content, image, id]
    );

    res.json({
      success: true,
      message: 'Cập nhật thông tin hợp tác thành công!'
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Lỗi tải file: ${error.message}` // Xử lý lỗi Multer
      });
    }
    console.error('Lỗi khi cập nhật hợp tác:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa thông tin hợp tác
const deleteCollaboration = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [existing] = await pool.query('SELECT image FROM collaborations WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Thông tin hợp tác không tồn tại.'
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

    const [result] = await pool.query('DELETE FROM collaborations WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Xóa thông tin hợp tác thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa hợp tác:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getCollaborations,
  createCollaboration,
  updateCollaboration,
  deleteCollaboration
};