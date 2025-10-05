const express = require('express');
const router = express.Router();
const { loginAdmin, getLoggedAdmin } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/login', loginAdmin);
router.get('/me', authenticate, getLoggedAdmin);

module.exports = router;