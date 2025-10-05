// upload.js
const multer = require('multer');
const path = require('path');

// Cấu hình lưu trữ file trên đĩa
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './Uploads'); // Thư mục lưu file
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); // Tạo tên file duy nhất
  }
});

// Tạo instance Multer với cấu hình
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Giới hạn kích thước file 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true); // Cho phép file hợp lệ
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh (JPEG, PNG, GIF).'), false); // Từ chối file không hợp lệ
    }
  }
});

// Xuất instance Multer
module.exports = upload;