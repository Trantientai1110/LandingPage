const express = require('express');
const featureController = require('../controllers/featureController');
const { authenticate, restrictTo } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', featureController.getAllFeatures);
router.post('/', authenticate, restrictTo('admin'), featureController.createFeature);
router.put('/:id', authenticate, restrictTo('admin'), featureController.updateFeature);
router.delete('/:id', authenticate, restrictTo('admin'), featureController.deleteFeature);

module.exports = router;