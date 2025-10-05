const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload'); // Import middleware upload
const {
  getBenefits,
  createBenefit,
  updateBenefit,
  deleteBenefit // Xác nhận hàm này được import
} = require('../controllers/benefitController'); // Import các hàm từ controller

// Lấy tất cả lợi ích (không cần đăng nhập)
router.get('/', getBenefits);

// Tạo lợi ích (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), upload.single('image'), createBenefit);

// Cập nhật lợi ích (admin và editor)
router.put('/:macd', authenticate, restrictTo(['admin', 'editor'], ['PUT']), upload.single('image'), updateBenefit);

// Xóa lợi ích (chỉ admin)
router.delete('/:macd', authenticate, restrictTo(['admin'], ['DELETE']), deleteBenefit ); // Dòng 22

module.exports = router;