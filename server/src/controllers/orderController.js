// server/src/controllers/orderController.js
const mongoose = require('mongoose');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const ReturnRequest = require('../models/ReturnRequest');
const asyncHandler = require('../utils/asyncHandler');
const { calculateCouponDiscount } = require('./couponController');
const { sendEmailSafe } = require('../utils/mailer');
const { logAudit } = require('../utils/audit');

const FALLBACK_SLUGS = {
  'prod-1': 'obsidian-flap-backpack',
  'prod-2': 'cognac-weekender-duffle',
  'prod-3': 'voyager-trunk-trolley',
  'prod-4': 'heritage-satchel-briefcase',
  'prod-5': 'duo-tone-bifold-wallet',
  'prod-6': 'nopal-structured-tote',
  'prod-7': 'botanica-roll-top-pack',
  'prod-8': 'passport-card-sleeve',
};

const resolveProductAndVariant = async (item) => {
  let product = null;
  const prodId = item.productId || item.product;

  if (mongoose.Types.ObjectId.isValid(prodId)) {
    product = await Product.findById(prodId);
  } else {
    const slug = item.slug || FALLBACK_SLUGS[prodId];
    if (slug) product = await Product.findOne({ slug });
  }
  if (!product) return { product: null, variant: null };

  let variant = null;
  const varId = item.variantId;
  if (mongoose.Types.ObjectId.isValid(varId)) {
    variant = product.variants.id(varId);
  }
  if (!variant && item.colorName) {
    variant = product.variants.find(
      (v) => v.colorName.toLowerCase() === item.colorName.toLowerCase()
    );
  }
  if (!variant) variant = product.variants[0];

  return { product, variant };
};

const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// =========================================================================
// STEP 1: CREATE RAZORPAY PAYMENT ORDER
// =========================================================================
exports.createPaymentOrder = asyncHandler(async (req, res) => {
  const { items, couponCode } = req.body;
  if (!items || items.length === 0) {
    throw Object.assign(new Error('Your bag is empty'), { statusCode: 400 });
  }

  let subtotal = 0;
  for (const item of items) {
    const { product, variant } = await resolveProductAndVariant(item);
    if (!product) {
      throw Object.assign(new Error('One or more products are unavailable'), { statusCode: 404 });
    }
    if (!variant || variant.stock < item.quantity) {
      throw Object.assign(
        new Error(`Insufficient stock for "${product.name}" (${variant?.colorName || ''})`),
        { statusCode: 400 }
      );
    }
    subtotal += product.price * item.quantity;
  }

  // Calculate discount server-side
  const { discount } = await calculateCouponDiscount(couponCode, subtotal, items);
  const payableAmount = Math.max(0, subtotal - discount);

  const rzp = getRazorpayInstance();
  if (!rzp) {
    // Fallback sandbox simulation if keys are missing
    return res.json({
      success: true,
      sandbox: true,
      amount: payableAmount * 100,
      currency: 'INR',
      razorpayOrderId: `sandbox_order_${Date.now()}`,
    });
  }

  // Create real Razorpay order in INR (amount in paise: ₹1 = 100 paise)
  const rzpOrder = await rzp.orders.create({
    amount: Math.round(payableAmount * 100),
    currency: 'INR',
    receipt: `vh_${Date.now().toString().slice(-8)}`,
    notes: {
      userId: req.user?._id?.toString() || 'guest',
      couponCode: couponCode || 'NONE',
    },
  });

  res.json({
    success: true,
    sandbox: false,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    razorpayOrderId: rzpOrder.id,
  });
});

// =========================================================================
// STEP 2: VERIFY PAYMENT & PLACE ORDER (UPI, CARD & COD)
// =========================================================================
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, paymentDetails, couponCode } = req.body;
  if (!items || items.length === 0) {
    throw Object.assign(new Error('No order items provided'), { statusCode: 400 });
  }

  // 1. Online Payment Verification (UPI / Cards / Netbanking)
  if (paymentMethod !== 'COD') {
    if (process.env.RAZORPAY_KEY_SECRET && !paymentDetails?.sandbox) {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
        paymentDetails || {};

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        throw Object.assign(new Error('Missing payment verification parameters'), { statusCode: 400 });
      }

      // Verify Razorpay HMAC SHA-256 signature
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        throw Object.assign(
          new Error('Payment verification failed! The payment signature does not match.'),
          { statusCode: 400 }
        );
      }
    }
  }

  // 2. Validate items, recalculate subtotal & deduct stock atomically
  let totalAmount = 0;
  const verifiedItems = [];

  for (const item of items) {
    const { product, variant } = await resolveProductAndVariant(item);
    if (!product || !variant) {
      throw Object.assign(new Error('Product or colour variant not found'), { statusCode: 404 });
    }

    // Atomic decrement in MongoDB: only deducts if available stock >= requested quantity
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: product._id,
        variants: { $elemMatch: { _id: variant._id, stock: { $gte: item.quantity } } },
      },
      { $inc: { 'variants.$.stock': -item.quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      throw Object.assign(
        new Error(`Sorry, "${product.name}" (${variant.colorName}) is out of stock!`),
        { statusCode: 400 }
      );
    }

    totalAmount += product.price * item.quantity;
    verifiedItems.push({
      product: product._id,
      vendor: product.vendor || null,
      vendorName: product.vendorName || 'Verdant Hide House',
      itemStatus: 'Placed',
      name: product.name,
      colorName: variant.colorName,
      sku: variant.sku,
      imageUrl: variant.imageUrl,
      price: product.price,
      quantity: item.quantity,
    });
  }

  // 3. Apply promo code discount
  const { discount, coupon } = await calculateCouponDiscount(couponCode, totalAmount, verifiedItems);
  const finalAmount = Math.max(0, totalAmount - discount);

  // 4. Save Order in MongoDB
  const order = await Order.create({
    user: req.user._id,
    orderNumber: `VH-${Date.now().toString().slice(-6)}`,
    items: verifiedItems,
    shippingAddress,
    subtotalAmount: totalAmount,
    couponCode: coupon ? coupon.code : '',
    discountAmount: discount,
    totalAmount: finalAmount,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
    paymentDetails: {
      razorpayOrderId: paymentDetails?.razorpay_order_id || '',
      razorpayPaymentId: paymentDetails?.razorpay_payment_id || '',
    },
  });

  if (coupon) {
    coupon.usedCount += 1;
    await coupon.save();
  }

  // 5. Clear customer's saved bag in database
  await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });

  // 6. Audit & Non-blocking Email confirmation
  await logAudit({
    req,
    action: 'ORDER_PLACED',
    entity: 'Order',
    entityId: order.orderNumber,
    summary: `Order ${order.orderNumber} placed for ₹${finalAmount.toLocaleString('en-IN')} via ${paymentMethod}`,
  });

  sendEmailSafe({
    to: req.user.email,
    subject: `Order Confirmed: ${order.orderNumber} — Verdant Hide`,
    html: `
      <h2>Thank you for your order, ${shippingAddress.fullName}!</h2>
      <p>Your order <strong>${order.orderNumber}</strong> has been successfully placed.</p>
      <p><strong>Total Amount:</strong> ₹${finalAmount.toLocaleString('en-IN')} (${paymentMethod})</p>
      <p><strong>Shipping Address:</strong> ${shippingAddress.addressLine}, ${shippingAddress.city} - ${shippingAddress.pincode}</p>
      <p>You can track the dispatch status directly in your account.</p>
    `,
  });

  res.status(201).json({ success: true, order });
});

// =========================================================================
// CUSTOMER & ADMIN WORKFLOWS
// =========================================================================
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, courierName, trackingNumber } = req.body;
  const update = { orderStatus };
  if (courierName !== undefined) update.courierName = courierName;
  if (trackingNumber !== undefined) update.trackingNumber = trackingNumber;

  const order = await Order.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  }).populate('user', 'name email');

  if (!order) {
    throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  }

  await logAudit({
    req,
    action: 'ORDER_STATUS_UPDATE',
    entity: 'Order',
    entityId: order.orderNumber,
    summary: `Order ${order.orderNumber} updated to ${order.orderStatus}${trackingNumber ? ` (AWB: ${trackingNumber})` : ''}`,
  });

  if (order.user?.email) {
    sendEmailSafe({
      to: order.user.email,
      subject: `Order ${order.orderNumber} Update: ${order.orderStatus}`,
      html: `<p>Your order <strong>${order.orderNumber}</strong> is now <strong>${order.orderStatus}</strong>.${order.trackingNumber ? ` Tracking Number: <strong>${order.trackingNumber}</strong>` : ''}</p>`,
    });
  }

  res.json({ success: true, order });
});

exports.requestReturnOrCancel = asyncHandler(async (req, res) => {
  const { type = 'Return', reason } = req.body;
  if (!reason || reason.trim().length < 5) {
    throw Object.assign(new Error('Please provide a reason (min 5 characters)'), { statusCode: 400 });
  }

  const order = await Order.findById(req.params.id);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  if (order.user.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }

  const existing = await ReturnRequest.findOne({ order: order._id });
  if (existing) {
    throw Object.assign(
      new Error(`Request ${existing.rmaNumber} already exists for this order.`),
      { statusCode: 400 }
    );
  }

  const returnReq = await ReturnRequest.create({
    rmaNumber: `RMA-${Date.now().toString().slice(-6)}`,
    order: order._id,
    orderNumber: order.orderNumber,
    user: req.user._id,
    type,
    reason: reason.trim(),
    refundAmount: order.totalAmount,
  });

  res.status(201).json({ success: true, returnRequest: returnReq });
});