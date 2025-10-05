const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload'); // Import middleware upload
const {
  getServices,
  createService,
  updateService,
  deleteService
} = require('../controllers/serviceController'); // Import các hàm từ controller

// Lấy tất cả dịch vụ (không cần đăng nhập)
router.get('/', getServices); // Dòng 7: Đảm bảo getServices tồn tại

// Tạo dịch vụ (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), upload.single('image'), createService);

// Cập nhật dịch vụ (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), upload.single('image'), updateService);

// Xóa dịch vụ (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteService);

module.exports = router;