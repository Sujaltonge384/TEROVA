// server/src/routes/adminRoutes.js
const router = require('express').Router();
const multer = require('multer');
const { protect, adminOnly, superAdminOnly } = require('../middleware/authMiddleware');
const { uploadImage } = require('../controllers/uploadController');
const { getLoginActivity } = require('../controllers/adminController');
const {
  getOverview,
  getSettings,
  updateSettings,
  updateVendorStatus,
  moderateProduct,
  adjustInventory,
  updateReturnStatus,
  updateStaffRole,
} = require('../controllers/adminController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(protect, adminOnly);

router.get('/overview', getOverview);
router.get('/settings', getSettings);
router.put('/settings', superAdminOnly, updateSettings);
router.patch('/vendors/:id', superAdminOnly, updateVendorStatus);
router.patch('/products/:id/approval', moderateProduct);
router.patch('/inventory/adjust', adjustInventory);
router.patch('/returns/:id', updateReturnStatus);
router.patch('/staff', superAdminOnly, updateStaffRole);
router.post('/upload', upload.single('image'), uploadImage);
router.get('/login-activity', superAdminOnly, getLoginActivity

module.exports = router;