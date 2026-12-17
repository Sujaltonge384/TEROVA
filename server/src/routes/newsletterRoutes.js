// server/src/routes/newsletterRoutes.js
const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { protect, adminOnly, requireDepartment } = require('../middleware/authMiddleware');
const { subscribe, unsubscribe, getSubscribers } = require('../controllers/newsletterController');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

router.post('/', limiter, subscribe);
router.post('/unsubscribe', limiter, unsubscribe);
router.get('/', protect, adminOnly, requireDepartment('CMS', 'Operations', 'Support'), getSubscribers);

module.exports = router;