const express = require('express');
const router = express.Router();
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload'); // Import middleware upload
const {
    getBanners,
    createBanner,
    updateBanner,
    deleteBanner
} = require('../controllers/bannerController'); // Import các hàm từ controller

// Lấy tất cả banners (không cần đăng nhập)
router.get('/', getBanners); // Dòng 7: Đảm bảo getBanners tồn tại

// Tạo banner (admin và editor)
router.post('/', authenticate, restrictTo(['admin', 'editor'], ['POST']), upload.single('image'), createBanner);

// Cập nhật banner (admin và editor)
router.put('/:id', authenticate, restrictTo(['admin', 'editor'], ['PUT']), upload.single('image'), updateBanner);

// Xóa banner (chỉ admin)
router.delete('/:id', authenticate, restrictTo(['admin'], ['DELETE']), deleteBanner);

module.exports = router;