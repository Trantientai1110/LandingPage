const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const {
  getContactInfo,
  updateContactInfo
} = require('../controllers/contactController');

// Lấy thông tin liên hệ (không cần đăng nhập)
router.get('/', getContactInfo);

// Cập nhật thông tin liên hệ (admin và editor)
router.put('/', authenticate, restrictTo(['admin', 'editor'], ['PUT']), updateContactInfo);

module.exports = router;