// server/src/controllers/couponController.js
const mongoose = require('mongoose');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { logAudit } = require('../utils/audit');

const pick = (obj = {}, keys = []) => {
  const out = {};
  for (const k of keys) {
    if (obj[k] !== undefined) out[k] = obj[k];
  }
  return out;
};

const COUPON_FIELDS = [
  'code',
  'discountType',
  'value',
  'minOrderAmount',
  'maxDiscount',
  'applicableCategory',
  'usageLimit',
  'startsAt',
  'expiresAt',
  'isActive',
];

exports.calculateCouponDiscount = async (code, subtotal, items = []) => {
  if (!code || !String(code).trim()) return { discount: 0, coupon: null };

  const coupon = await Coupon.findOne({
    code: String(code).toUpperCase().trim(),
    isActive: true,
  });
  if (!coupon) {
    throw Object.assign(new Error('Invalid or paused promo code'), { statusCode: 400 });
  }

  const now = new Date();
  if (coupon.startsAt && new Date(coupon.startsAt) > now) {
    throw Object.assign(new Error('This promo code is not active yet'), { statusCode: 400 });
  }
  if (new Date(coupon.expiresAt) < now) {
    throw Object.assign(new Error('This promo code has expired'), { statusCode: 400 });
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw Object.assign(new Error('Promo code usage limit reached'), { statusCode: 400 });
  }
  if (subtotal < coupon.minOrderAmount) {
    throw Object.assign(
      new Error(
        `Minimum purchase of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}`
      ),
      { statusCode: 400 }
    );
  }

  // Category eligibility check (if coupon is restricted to a category and items are supplied)
  let eligibleSubtotal = subtotal;
  if (
    coupon.applicableCategory &&
    coupon.applicableCategory !== 'all' &&
    Array.isArray(items) &&
    items.length > 0
  ) {
    eligibleSubtotal = 0;
    for (const item of items) {
      const prodId = item.product || item.productId;
      let prod = null;

      if (mongoose.Types.ObjectId.isValid(prodId)) {
        prod = await Product.findById(prodId).select('category price').lean();
      } else if (item.slug) {
        prod = await Product.findOne({ slug: String(item.slug) })
          .select('category price')
          .lean();
      }

      const qty =
        Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0
          ? Number(item.quantity)
          : 1;

      if (prod && prod.category === coupon.applicableCategory) {
        eligibleSubtotal += prod.price * qty;
      }
    }

    if (eligibleSubtotal === 0) {
      throw Object.assign(
        new Error(`${coupon.code} is valid only on ${coupon.applicableCategory} items.`),
        { statusCode: 400 }
      );
    }
  }

  let discount =
    coupon.discountType === 'PERCENT'
      ? Math.round((eligibleSubtotal * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscount && coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }
  discount = Math.max(0, Math.min(discount, eligibleSubtotal));

  return { discount, coupon };
};

exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal, items } = req.body;
  const { discount, coupon } = await exports.calculateCouponDiscount(
    code,
    Number(subtotal || 0),
    Array.isArray(items) ? items : []
  );

  if (!coupon) {
    throw Object.assign(new Error('Please enter a promo code'), { statusCode: 400 });
  }

  res.json({
    success: true,
    code: coupon.code,
    discount,
    message: `${coupon.code} applied — you save ₹${discount.toLocaleString('en-IN')}!`,
  });
});

exports.getAllCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, coupons });
});

exports.createCoupon = asyncHandler(async (req, res) => {
  const payload = pick(req.body, COUPON_FIELDS);
  if (payload.code) payload.code = String(payload.code).toUpperCase().trim();

  const coupon = await Coupon.create(payload);

  await logAudit({
    req,
    action: 'COUPON_CREATE',
    entity: 'Coupon',
    entityId: coupon.code,
    summary: `Created coupon ${coupon.code} (${coupon.discountType} ${coupon.value})`,
  });

  res.status(201).json({ success: true, coupon });
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid coupon ID'), { statusCode: 400 });
  }

  const payload = pick(req.body, COUPON_FIELDS);
  if (payload.code) payload.code = String(payload.code).toUpperCase().trim();

  const coupon = await Coupon.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!coupon) {
    throw Object.assign(new Error('Coupon not found'), { statusCode: 404 });
  }

  await logAudit({
    req,
    action: 'COUPON_UPDATE',
    entity: 'Coupon',
    entityId: coupon.code,
    summary: `Updated coupon ${coupon.code} (isActive=${coupon.isActive})`,
  });

  res.json({ success: true, coupon });
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid coupon ID'), { statusCode: 400 });
  }

  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    throw Object.assign(new Error('Coupon not found'), { statusCode: 404 });
  }

  await logAudit({
    req,
    action: 'COUPON_DELETE',
    entity: 'Coupon',
    entityId: coupon.code,
    summary: `Deleted coupon ${coupon.code}`,
  });

  res.json({ success: true, message: 'Coupon deleted' });
});