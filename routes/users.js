const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authenticate, restrictTo('admin'), userController.getUsers);
router.post('/', authenticate, restrictTo('admin'), userController.createUser);
router.delete('/:mansd', authenticate, restrictTo('admin'), userController.deleteUser);

module.exports = router;