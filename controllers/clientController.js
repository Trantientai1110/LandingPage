const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Lấy tất cả khách hàng
const getClients = async (req, res) => {
  try {
    const [clients] = await pool.query('SELECT * FROM clients ORDER BY created_at DESC');
    res.json({
      success: true,
      message: 'Lấy danh sách khách hàng thành công!',
      data: clients
    });
  } catch (error) {
    console.error('Lỗi khi lấy khách hàng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Tạo khách hàng mới
const createClient = async (req, res) => {
  try {
    const { tenkh, sdt } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!tenkh || !sdt || !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tên, số điện thoại và chọn ảnh.'
      });
    }

    const isValidPhone = /^0\d{9}$/.test(sdt);
    if (!isValidPhone) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại phải có 10 chữ số và bắt đầu bằng số 0.'
      });
    }

    const uploadDir = path.join(__dirname, '../Uploads/clients');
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

    const image = `/Uploads/clients/${filename}`;
    const [result] = await pool.query(
      'INSERT INTO clients (tenkh, sdt, image, nguoidung_id) VALUES (?, ?, ?, ?)',
      [tenkh, sdt, image, nguoidungId]
    );

    res.status(201).json({
      success: true,
      message: 'Tạo khách hàng thành công!',
      data: {
        makh: result.insertId,
        tenkh,
        sdt,
        image
      }
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Lỗi tải file: ${error.message}` // Xử lý lỗi Multer
      });
    }
    console.error('Lỗi khi tạo khách hàng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Cập nhật khách hàng
const updateClients = async (req, res) => {
  try {
    const { id } = req.params;
    const { tenkh, sdt } = req.body;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    if (!tenkh || !sdt) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tên và số điện thoại.'
      });
    }

    const isValidPhone = /^0\d{9}$/.test(sdt);
    if (!isValidPhone) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại phải có 10 chữ số và bắt đầu bằng số 0.'
      });
    }

    const [existing] = await pool.query('SELECT image FROM clients WHERE makh = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Khách hàng không tồn tại.'
      });
    }

    let image = existing[0].image;
    if (req.file) {
      const uploadDir = path.join(__dirname, '../Uploads/clients');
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

      image = `/Uploads/clients/${filename}`;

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
      'UPDATE clients SET tenkh = ?, sdt = ?, image = ? WHERE makh = ?',
      [tenkh, sdt, image, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Khách hàng không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật khách hàng thành công!'
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Lỗi tải file: ${error.message}` // Xử lý lỗi Multer
      });
    }
    console.error('Lỗi khi cập nhật khách hàng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

// Xóa khách hàng
const deleteClients = async (req, res) => {
  try {
    const { id } = req.params;
    const nguoidungId = req.admin?.id;

    if (!nguoidungId || req.admin.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện hành động này.'
      });
    }

    const [existing] = await pool.query('SELECT image FROM clients WHERE makh = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Khách hàng không tồn tại.'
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
      'DELETE FROM clients WHERE makh = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Khách hàng không tồn tại.'
      });
    }

    res.json({
      success: true,
      message: 'Xóa khách hàng thành công!'
    });
  } catch (error) {
    console.error('Lỗi khi xóa khách hàng:', error);
    res.status(500).json({
      success: false,
      message: `Lỗi hệ thống: ${error.message}`
    });
  }
};

module.exports = {
  getClients,
  createClient,
  updateClients,
  deleteClients
};