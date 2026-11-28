// server/src/routes/vendorRoutes.js
const router = require('express').Router();
const multer = require('multer');
const { protect, vendorOnly } = require('../middleware/authMiddleware');
const { uploadImage } = require('../controllers/uploadController');
const {
  applyAsVendor,
  getVendorDashboard,
  updateVendorSettings,
  adjustVendorStock,
  raiseVendorSupportTicket,
  createVendorProduct,
  updateVendorProduct,
  deleteVendorProduct,
  updateVendorOrderItem,
} = require('../controllers/vendorController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PNG, JPG, WebP, or PDF files are allowed'), false);
  },
});

router.post('/apply', protect, applyAsVendor);
router.get('/dashboard', protect, vendorOnly, getVendorDashboard);
router.put('/store', protect, vendorOnly, updateVendorSettings);
router.patch('/inventory', protect, vendorOnly, adjustVendorStock);
router.post('/support', protect, vendorOnly, raiseVendorSupportTicket);
router.post('/products', protect, vendorOnly, createVendorProduct);
router.put('/products/:id', protect, vendorOnly, updateVendorProduct);
router.delete('/products/:id', protect, vendorOnly, deleteVendorProduct);
router.patch('/orders/:orderId/items/:itemId', protect, vendorOnly, updateVendorOrderItem);
router.post('/upload', protect, vendorOnly, upload.single('image'), uploadImage);
router.post('/upload-doc', protect, upload.single('image'), uploadImage);

module.exports = router;