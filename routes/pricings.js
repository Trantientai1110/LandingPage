const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const {
  getPricings,
  createPricing,
  updatePricing,
  deletePricing
} = require('../controllers/pricingController');

// Lấy tất cả gói giá (không cần đăng nhập)
router.get('/', getPricings);

// Tạo gói giá (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), createPricing);

// Cập nhật gói giá (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), updatePricing);

// Xóa gói giá (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deletePricing);

module.exports = router;