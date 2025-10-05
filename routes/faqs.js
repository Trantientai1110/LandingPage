const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const {
  getFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ
} = require('../controllers/faqController'); // Import các hàm từ controller

// Lấy tất cả FAQs (không cần đăng nhập)
router.get('/', getFAQs); // Dòng 6: Đảm bảo getFAQs tồn tại

// Tạo FAQ (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), createFAQ);

// Cập nhật FAQ (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), updateFAQ);

// Xóa FAQ (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteFAQ);

module.exports = router;