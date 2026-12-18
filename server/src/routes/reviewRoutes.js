// server/src/routes/reviewRoutes.js
const router = require('express').Router();
const { protect, adminOnly, requireDepartment } = require('../middleware/authMiddleware');
const {
  getProductReviews,
  submitProductReview,
  getAdminReviews,
  moderateReview,
} = require('../controllers/reviewController');

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, submitProductReview);
router.get('/admin', protect, adminOnly, requireDepartment('Catalogue', 'Support', 'Operations'), getAdminReviews);
router.patch('/admin/:id', protect, adminOnly, requireDepartment('Catalogue', 'Support', 'Operations'), moderateReview);

module.exports = router;