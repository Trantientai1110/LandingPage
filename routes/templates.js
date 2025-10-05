const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const {
  getAllTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate
} = require('../controllers/templateController');

// Lấy tất cả mẫu giao diện (không yêu cầu đăng nhập)
router.get('/', getAllTemplates);

// Tạo mới mẫu giao diện (chỉ admin hoặc editor)
router.post(
  '/',
  authenticate,
  restrictTo(['admin', 'editor'], ['POST']),
  upload.single('thumbnail'),
  createTemplate
);

// Cập nhật mẫu giao diện theo ID (chỉ admin hoặc editor)
router.put(
  '/:id',
  authenticate,
  restrictTo(['admin', 'editor'], ['PUT']),
  upload.single('thumbnail'),
  updateTemplate
);

// Xóa mẫu giao diện theo ID (chỉ admin)
router.delete(
  '/:id',
  authenticate,
  restrictTo(['admin'], ['DELETE']),
  deleteTemplate
);

module.exports = router;
