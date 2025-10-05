const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const {
  getCollaborations,
  createCollaboration,
  updateCollaboration,
  deleteCollaboration
} = require('../controllers/collaborationController');

// Lấy tất cả hợp tác (không cần đăng nhập)
router.get('/', getCollaborations);

// Tạo hợp tác (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), upload.single('image'), createCollaboration);

// Cập nhật hợp tác (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), upload.single('image'), updateCollaboration);

// Xóa hợp tác (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteCollaboration);

module.exports = router;