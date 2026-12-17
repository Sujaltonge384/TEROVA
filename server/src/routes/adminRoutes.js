// server/src/routes/adminRoutes.js
const router = require('express').Router();
const multer = require('multer');
const {
  protect,
  adminOnly,
  superAdminOnly,
  requireDepartment,
} = require('../middleware/authMiddleware');
const { uploadImage } = require('../controllers/uploadController');
const {
  getOverview,
  getSettings,
  updateSettings,
  updateVendorStatus,
  moderateProduct,
  adjustInventory,
  updateReturnStatus,
  updateStaffRole,
  getLoginActivity,
} = require('../controllers/adminController');
const { recordVendorPayout /* ...existing */ } = require('../controllers/adminController');


const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(Object.assign(new Error('Only PNG, JPG, or WebP images are allowed'), { statusCode: 400 }));
  },
});

router.use(protect, adminOnly);

router.get('/overview', getOverview);
router.get('/settings', getSettings);
router.put('/settings', superAdminOnly, updateSettings);
router.patch('/vendors/:id', superAdminOnly, updateVendorStatus);
router.patch(
  '/products/:id/approval',
  requireDepartment('Catalogue', 'Operations'),
  moderateProduct
);
router.patch(
  '/inventory/adjust',
  requireDepartment('Catalogue', 'Operations'),
  adjustInventory
);
router.patch(
  '/returns/:id',
  requireDepartment('Operations', 'Support', 'Finance'),
  updateReturnStatus
);
router.patch('/staff', superAdminOnly, updateStaffRole);
router.get('/login-activity', superAdminOnly, getLoginActivity);
router.post(
  '/upload',
  requireDepartment('Catalogue', 'Operations', 'CMS'),
  upload.single('image'),
  uploadImage
);
router.post('/payouts', requireDepartment('Finance'), recordVendorPayout);

module.exports = router;