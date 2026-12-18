// server/src/controllers/userController.js
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

exports.syncCart = asyncHandler(async (req, res) => {
  const { productId, variantId, quantity } = req.body;
  const user = await User.findById(req.user._id);

  const idx = user.cart.findIndex(
    (item) =>
      item.product.toString() === productId &&
      item.variantId.toString() === variantId
  );

  if (quantity <= 0) {
    user.cart = user.cart.filter(
      (item) =>
        !(
          item.product.toString() === productId &&
          item.variantId.toString() === variantId
        )
    );
  } else if (idx > -1) {
    user.cart[idx].quantity = quantity;
  } else {
    user.cart.push({ product: productId, variantId, quantity });
  }

  await user.save();
  await user.populate('cart.product');
  res.json({ success: true, cart: user.cart });
});

exports.deleteAccount = asyncHandler(async (req, res) => {
  const password = String(req.body.password || '');
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw Object.assign(new Error('Account not found'), { statusCode: 404 });

  if (user.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount <= 1) {
      throw Object.assign(
        new Error('Cannot delete the only Super Admin account. Assign another admin first.'),
        { statusCode: 400 }
      );
    }
  }

  if (!(await user.comparePassword(password))) {
    throw Object.assign(new Error('Password is incorrect'), { statusCode: 401 });
  }

  // Anonymize user PII while preserving historical financial/order integrity
  user.name = 'Deleted User';
  user.email = `deleted_${user._id}@redacted.terova.invalid`;
  user.phone = '';
  user.addresses = [];
  user.cart = [];
  user.wishlist = [];
  user.role = 'customer';
  user.staffDepartment = '';
  user.twoFactorEnabled = false;
  user.twoFactorSecret = '';
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: 'Your account and personal data have been erased.' });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user._id);

  const exists = user.wishlist.some((id) => id.toString() === productId);
  user.wishlist = exists
    ? user.wishlist.filter((id) => id.toString() !== productId)
    : [...user.wishlist, productId];

  await user.save();
  await user.populate('wishlist');
  res.json({ success: true, wishlist: user.wishlist });
});

// Add inside server/src/controllers/userController.js

exports.updateProfile = asyncHandler(async (req, res) => {
  const name = req.body.name !== undefined ? String(req.body.name).trim() : undefined;
  const rawPhone = req.body.phone !== undefined ? String(req.body.phone).trim() : undefined;

  if (name !== undefined && name.length < 2) {
    throw Object.assign(new Error('Name must be at least 2 characters'), { statusCode: 400 });
  }

  let cleanPhone = undefined;
  if (rawPhone !== undefined) {
    if (rawPhone === '') {
      cleanPhone = '';
    } else {
      const digits = rawPhone.replace(/\D/g, '').replace(/^91/, '').replace(/^0/, '');
      if (digits.length > 0 && !/^[6-9]\d{9}$/.test(digits)) {
        throw Object.assign(new Error('Enter a valid 10-digit Indian mobile number'), {
          statusCode: 400,
        });
      }
      cleanPhone = digits;
    }
  }

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (cleanPhone !== undefined) updates.phone = cleanPhone;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      addresses: user.addresses,
    },
  });
});

exports.addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(
    (a) => a._id.toString() !== req.params.addressId
  );
  await user.save();
  res.json({ success: true, addresses: user.addresses });
});