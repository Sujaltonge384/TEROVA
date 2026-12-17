// server/src/controllers/authController.js
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const LoginActivity = require('../models/LoginActivity');
const { sendEmailSafe } = require('../utils/mailer');

const signToken = (user) =>
  jwt.sign(
    { id: user._id, tv: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  addresses: user.addresses || [],
  role: user.role,
  staffDepartment: user.staffDepartment || '',
  vendorProfile: user.vendorProfile || { status: 'none' },
});

exports.register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').toLowerCase().trim();
  const password = String(req.body.password || '');

  if (name.length < 2) {
    throw Object.assign(new Error('Full name is required'), { statusCode: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw Object.assign(new Error('Please enter a valid email address'), { statusCode: 400 });
  }
  if (password.length < 8) {
    throw Object.assign(new Error('Password must be at least 8 characters'), { statusCode: 400 });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
  }

  const ip = (req.headers['x-forwarded-for']?.split(',')[0] || req.ip || '').trim();
  const user = await User.create({
    name,
    email,
    password,
    lastLoginAt: new Date(),
    lastLoginIp: ip,
  });

  const token = signToken(user);

  sendEmailSafe({
    to: user.email,
    subject: 'Welcome to TEROVA Atelier',
    html: `<p>Welcome, ${user.name}! Your TEROVA account is now active.</p>`,
  });

  res.status(201).json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const normalizedEmail = String(req.body.email || '').toLowerCase().trim();
  const password = String(req.body.password || '');
  const ip = (req.headers['x-forwarded-for']?.split(',')[0] || req.ip || '').trim();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 180);

  if (!normalizedEmail || !password) {
    throw Object.assign(new Error('Email and password are required'), { statusCode: 400 });
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    LoginActivity.create({
      user: user?._id || null,
      email: normalizedEmail,
      role: user?.role || 'unknown',
      status: 'FAILED',
      reason: user ? 'Wrong password' : 'Account not found',
      ip,
      userAgent,
    }).catch(() => {});

    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  user.lastLoginAt = new Date();
  user.lastLoginIp = ip;
  await user.save({ validateBeforeSave: false });

  LoginActivity.create({
    user: user._id,
    email: user.email,
    role: user.role,
    status: 'SUCCESS',
    reason: 'Authenticated',
    ip,
    userAgent,
  }).catch(() => {});

  const token = signToken(user);
  res.json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

exports.logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
  res.json({ success: true, message: 'Signed out cleanly from all sessions' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });

  // Always return generic success to avoid email enumeration
  if (!user) {
    return res.json({
      success: true,
      message: 'If an account exists for that email, a reset link has been sent.',
    });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
  const resetUrl = `${clientUrl}/profile?resetToken=${rawToken}`;

  sendEmailSafe({
    to: user.email,
    subject: 'Reset Your TEROVA Password',
    html: `<p>Click below to reset your password (expires in 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  });

  res.json({
    success: true,
    message: 'If an account exists for that email, a reset link has been sent.',
  });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const rawToken = String(req.body.token || '').trim();
  const newPassword = String(req.body.password || '');

  if (!rawToken || newPassword.length < 8) {
    throw Object.assign(new Error('Valid token and 8+ character password required'), {
      statusCode: 400,
    });
  }

  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw Object.assign(new Error('Reset token is invalid or expired'), { statusCode: 400 });
  }

  user.password = newPassword;
  user.resetPasswordToken = '';
  user.resetPasswordExpires = null;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  const token = signToken(user);
  res.json({ success: true, token, user: formatUserResponse(user) });
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist')
    .populate('cart.product');
  res.json({ success: true, user });
});