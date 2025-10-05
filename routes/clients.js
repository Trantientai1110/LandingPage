const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const {
  getClients,
  createClient,
  updateClients,
  deleteClients
} = require('../controllers/clientController');

// Lấy tất cả khách hàng (không cần đăng nhập)
router.get('/', getClients);

// Tạo khách hàng (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), upload.single('image'), createClient);

// Cập nhật khách hàng (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), upload.single('image'), updateClients);

// Xóa khách hàng (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteClients);

module.exports = router;