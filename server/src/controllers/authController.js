// server/src/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const LoginActivity = require('../models/LoginActivity');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// Helper so register & login always return the exact same user shape
const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  addresses: user.addresses || [],
  role: user.role,
  vendorProfile: user.vendorProfile || { status: 'none' },
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const ip = (req.headers['x-forwarded-for']?.split(',')[0] || req.ip || '').trim();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 180);

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    // Log failed attempt WITHOUT ever logging the password
    LoginActivity.create({
      user: user?._id || null,
      email: normalizedEmail,
      role: user?.role || 'unknown',
      status: 'FAILED',
      reason: user ? 'Wrong password' : 'Account not found',
      ip,
      userAgent,
    }).catch(() => {});

    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  // Update last login info on User
  user.lastLoginAt = new Date();
  user.lastLoginIp = ip;
  await user.save({ validateBeforeSave: false });

  // Log successful login
  LoginActivity.create({
    user: user._id,
    email: user.email,
    role: user.role,
    status: 'SUCCESS',
    reason: 'Authenticated',
    ip,
    userAgent,
  }).catch(() => {});

  const token = signToken(user._id);
  res.json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist')
    .populate('cart.product');
  res.json({ success: true, user });
});