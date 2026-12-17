// server/src/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Not authorized, token missing');
    err.statusCode = 401;
    throw err;
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) {
    const err = new Error('User no longer exists');
    err.statusCode = 401;
    throw err;
  }

  // Revocation check via tokenVersion (supports logout & password reset invalidation)
  if ((decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
    const err = new Error('Session expired or signed out. Please sign in again.');
    err.statusCode = 401;
    throw err;
  }

  // Reject tokens issued before last password change
  if (user.passwordChangedAt && decoded.iat) {
    const changedTs = Math.floor(user.passwordChangedAt.getTime() / 1000);
    if (decoded.iat < changedTs) {
      const err = new Error('Password was changed recently. Please sign in again.');
      err.statusCode = 401;
      throw err;
    }
  }

  req.user = user;
  next();
});

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'staff') {
    const err = new Error('Admin or Staff access required');
    err.statusCode = 403;
    return next(err);
  }
  next();
};

exports.superAdminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    const err = new Error('Super Admin permission required for this action');
    err.statusCode = 403;
    return next(err);
  }
  next();
};

exports.requireDepartment = (...allowedDepartments) => (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  if (
    req.user?.role === 'staff' &&
    allowedDepartments.includes(req.user.staffDepartment)
  ) {
    return next();
  }
  const err = new Error(
    `Access restricted to ${allowedDepartments.join(' / ')} department or Super Admin`
  );
  err.statusCode = 403;
  return next(err);
};

exports.vendorOnly = (req, res, next) => {
  if (req.user?.role !== 'vendor' && req.user?.role !== 'admin') {
    const err = new Error('Vendor account required');
    err.statusCode = 403;
    return next(err);
  }
  if (req.user.role === 'vendor' && req.user.vendorProfile?.status !== 'approved') {
    const err = new Error('Your vendor store is pending Super Admin approval');
    err.statusCode = 403;
    return next(err);
  }
  next();
};