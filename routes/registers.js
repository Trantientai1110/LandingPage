const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const {
  getAllRegisters,
  createRegister,
  getRegisterById,
  deleteRegister
} = require('../controllers/registerController');

// Lấy tất cả đăng ký (chỉ admin)
router.get('/', authenticate, restrictTo(['admin'], ['GET']), getAllRegisters);

// Tạo đăng ký (không cần đăng nhập)
router.post('/', createRegister);

// Lấy đăng ký theo ID (chỉ admin)
router.get('/:id', authenticate, restrictTo(['admin'], ['GET']), getRegisterById);

// Xóa đăng ký (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteRegister);

module.exports = router;