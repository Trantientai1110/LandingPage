const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload'); // Import upload một lần
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
} = require('../controllers/newsController');

// Lấy tất cả tin tức (không cần đăng nhập)
router.get('/', getAllNews);

// Lấy tin tức theo ID (không cần đăng nhập)
router.get('/:id', getNewsById);

// Tạo tin tức (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), upload.single('image'), createNews);

// Cập nhật tin tức (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), upload.single('image'), updateNews);

// Xóa tin tức (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteNews);

module.exports = router;