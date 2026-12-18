// server/src/controllers/authController.js
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const LoginActivity = require('../models/LoginActivity');
const { sendEmailSafe } = require('../utils/mailer');

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const generateBase32Secret = (bytes = 20) => {
  const buf = crypto.randomBytes(bytes);
  let bits = 0;
  let value = 0;
  let output = '';
  for (const b of buf) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
};

const base32ToBuffer = (secret = '') => {
  const clean = String(secret).toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out = [];
  for (const char of clean) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
};

const verifyTotpCode = (secret, code) => {
  const cleanCode = String(code || '').trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;

  const key = base32ToBuffer(secret);
  const currentStep = Math.floor(Date.now() / 30000);

  for (let offset = -1; offset <= 1; offset++) {
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(currentStep + offset));
    const hmac = crypto.createHmac('sha1', key).update(counter).digest();
    const pos = hmac[hmac.length - 1] & 0x0f;
    const binCode =
      ((hmac[pos] & 0x7f) << 24) |
      ((hmac[pos + 1] & 0xff) << 16) |
      ((hmac[pos + 2] & 0xff) << 8) |
      (hmac[pos + 3] & 0xff);
    const otp = String(binCode % 1000000).padStart(6, '0');
    if (otp === cleanCode) return true;
  }
  return false;
};

const signToken = (user) =>
  jwt.sign(
    { id: user._id, tv: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const setSessionCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('trv_session', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

const clearSessionCookie = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('trv_session', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });
};

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  addresses: user.addresses || [],
  role: user.role,
  staffDepartment: user.staffDepartment || '',
  twoFactorEnabled: Boolean(user.twoFactorEnabled),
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
  setSessionCookie(res, token);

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

  // Require TOTP verification if 2FA is enabled on this account
  if (user.twoFactorEnabled) {
    const tempToken = jwt.sign(
      { id: user._id, scope: '2fa', tv: user.tokenVersion || 0 },
      process.env.JWT_SECRET,
      { expiresIn: '5m' }
    );
    return res.json({
      success: true,
      requires2FA: true,
      tempToken,
      message: 'Enter your 6-digit Authenticator code to complete sign in.',
    });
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
  setSessionCookie(res, token);

  res.json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

exports.verify2FALogin = asyncHandler(async (req, res) => {
  const tempToken = String(req.body.tempToken || '');
  const code = String(req.body.code || '').trim();
  const ip = (req.headers['x-forwarded-for']?.split(',')[0] || req.ip || '').trim();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 180);

  if (!tempToken || !code) {
    throw Object.assign(new Error('Challenge token and 6-digit code are required'), {
      statusCode: 400,
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
  } catch {
    throw Object.assign(new Error('2FA challenge expired. Please sign in again.'), {
      statusCode: 401,
    });
  }

  if (decoded.scope !== '2fa') {
    throw Object.assign(new Error('Invalid 2FA token scope'), { statusCode: 401 });
  }

  const user = await User.findById(decoded.id).select('+twoFactorSecret');
  if (!user || !user.twoFactorEnabled || !verifyTotpCode(user.twoFactorSecret, code)) {
    LoginActivity.create({
      user: user?._id || null,
      email: user?.email || 'unknown',
      role: user?.role || 'unknown',
      status: 'FAILED',
      reason: 'Invalid 2FA code',
      ip,
      userAgent,
    }).catch(() => {});
    throw Object.assign(new Error('Invalid 6-digit authenticator code'), { statusCode: 401 });
  }

  user.lastLoginAt = new Date();
  user.lastLoginIp = ip;
  await user.save({ validateBeforeSave: false });

  LoginActivity.create({
    user: user._id,
    email: user.email,
    role: user.role,
    status: 'SUCCESS',
    reason: 'Authenticated (2FA)',
    ip,
    userAgent,
  }).catch(() => {});

  const token = signToken(user);
  setSessionCookie(res, token);

  res.json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

exports.setup2FA = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+twoFactorSecret');
  const secret = generateBase32Secret(20);
  user.twoFactorSecret = secret;
  await user.save({ validateBeforeSave: false });

  const issuer = encodeURIComponent('TEROVA Atelier');
  const account = encodeURIComponent(user.email);
  const otpauthUrl = `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

  res.json({
    success: true,
    secret,
    otpauthUrl,
  });
});

exports.enable2FA = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim();
  const user = await User.findById(req.user._id).select('+twoFactorSecret');

  if (!user.twoFactorSecret || !verifyTotpCode(user.twoFactorSecret, code)) {
    throw Object.assign(new Error('Invalid 6-digit verification code'), { statusCode: 400 });
  }

  user.twoFactorEnabled = true;
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: 'Two-factor authentication is now enabled.',
    twoFactorEnabled: true,
  });
});

exports.disable2FA = asyncHandler(async (req, res) => {
  const password = String(req.body.password || '');
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(password))) {
    throw Object.assign(new Error('Current password is incorrect'), { statusCode: 401 });
  }

  user.twoFactorEnabled = false;
  user.twoFactorSecret = '';
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: 'Two-factor authentication disabled.',
    twoFactorEnabled: false,
  });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (newPassword.length < 8 || !/(?=.*[A-Za-z])(?=.*\d)/.test(newPassword)) {
    throw Object.assign(
      new Error('New password must be 8+ characters and include letters and numbers'),
      { statusCode: 400 }
    );
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw Object.assign(new Error('Current password is incorrect'), { statusCode: 401 });
  }

  user.password = newPassword;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  const token = signToken(user);
  setSessionCookie(res, token);

  res.json({ success: true, token, message: 'Password updated successfully.' });
});

exports.logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
  clearSessionCookie(res);
  res.json({ success: true, message: 'Signed out cleanly from all sessions' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });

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

  const clientUrl = (process.env.CLIENT_URL || 'https://www.terovaa.cv').replace(/\/$/, '');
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
  setSessionCookie(res, token);
  res.json({ success: true, token, user: formatUserResponse(user) });
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist')
    .populate('cart.product');
  res.json({ success: true, user });
});