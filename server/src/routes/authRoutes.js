// server/src/routes/authRoutes.js
const router = require('express').Router();
const { z } = require('zod');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const {
  register,
  login,
  verify2FALogin,
  setup2FA,
  enable2FA,
  disable2FA,
  changePassword,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
} = require('../controllers/authController');

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/(?=.*[A-Za-z])(?=.*\d)/, 'Password must include both letters and numbers'),
});

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

const resetSchema = z.object({
  token: z.string().min(10, 'Valid reset token required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/(?=.*[A-Za-z])(?=.*\d)/, 'Password must include both letters and numbers'),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/forgot-password', validate(forgotSchema), forgotPassword);
router.post('/reset-password', validate(resetSchema), resetPassword);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/verify-2fa', verify2FALogin);
router.post('/2fa/setup', protect, setup2FA);
router.post('/2fa/enable', protect, enable2FA);
router.post('/2fa/disable', protect, disable2FA);
router.put('/change-password', protect, changePassword);

module.exports = router;