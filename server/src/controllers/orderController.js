// server/src/controllers/orderController.js
const mongoose = require('mongoose');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const StoreConfig = require('../models/StoreConfig');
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

const getStoreSettings = async () => {
  let config = await StoreConfig.findOne();
  if (!config) config = await StoreConfig.create({});
  return config;
};

const parseValidQty = (rawQty) => {
  const qty = Number(rawQty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 25) {
    throw Object.assign(
      new Error('Item quantity must be a whole number between 1 and 25'),
      { statusCode: 400 }
    );
  }
  return qty;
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
  if (!product || !product.isActive) return { product: null, variant: null };

  let variant = null;
  const varId = item.variantId;
  if (mongoose.Types.ObjectId.isValid(varId)) {
    variant = product.variants.id(varId);
  }
  if (!variant && item.colorName) {
    variant = product.variants.find(
      (v) => v.colorName.toLowerCase() === String(item.colorName).toLowerCase()
    );
  }
  if (!variant) variant = product.variants[0];

  return { product, variant };
};

const getRazorpayInstance = () => {
  const keyId = String(process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const timingSafeHexEqual = (a, b) => {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// =========================================================================
// STEP 1: CREATE RAZORPAY PAYMENT ORDER
// =========================================================================
exports.createPaymentOrder = asyncHandler(async (req, res) => {
  const { items, couponCode } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('Your bag is empty'), { statusCode: 400 });
  }

  const config = await getStoreSettings();
  if (!config.razorpayEnabled) {
    throw Object.assign(new Error('Online payments are temporarily disabled'), { statusCode: 400 });
  }

  let subtotal = 0;
  const resolvedForCoupon = [];

  for (const item of items) {
    const qty = parseValidQty(item.quantity);
    const { product, variant } = await resolveProductAndVariant(item);
    if (!product) {
      throw Object.assign(new Error('One or more products are unavailable'), { statusCode: 404 });
    }
    if (!variant || variant.stock < qty) {
      throw Object.assign(
        new Error(`Insufficient stock for "${product.name}" (${variant?.colorName || ''})`),
        { statusCode: 400 }
      );
    }
    subtotal += product.price * qty;
    resolvedForCoupon.push({
      product: product._id,
      category: product.category,
      price: product.price,
      quantity: qty,
    });
  }

  const { discount } = await calculateCouponDiscount(couponCode, subtotal, resolvedForCoupon);
  const shippingFee = subtotal >= config.freeShippingThreshold ? 0 : config.flatShippingFee;
  const payableAmount = Math.max(0, subtotal - discount + shippingFee);

  const rzp = getRazorpayInstance();
  if (!rzp) {
    throw Object.assign(
      new Error('Razorpay is not configured on server (missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).'),
      { statusCode: 500 }
    );
  }

 let rzpOrder;
  try {
    rzpOrder = await rzp.orders.create({
      amount: Math.round(payableAmount * 100),
      currency: 'INR',
      receipt: `trv_${Date.now().toString().slice(-8)}`,
      notes: {
        userId: req.user?._id?.toString() || 'guest',
        couponCode: couponCode || 'NONE',
      },
    });
  } catch (rzpErr) {
    const desc =
      rzpErr?.error?.description || rzpErr?.message || 'Razorpay authentication failed';
    throw Object.assign(new Error(`Razorpay Error: ${desc}`), { statusCode: 502 });
  }

  res.json({
    success: true,
    sandbox: false,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    shippingFee,
    razorpayOrderId: rzpOrder.id,
  });
});

// =========================================================================
// STEP 2: VERIFY PAYMENT & PLACE ORDER (ONLINE & COD)
// =========================================================================
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, paymentDetails, couponCode } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('No order items provided'), { statusCode: 400 });
  }
  if (
    !shippingAddress?.fullName ||
    !shippingAddress?.phone ||
    !shippingAddress?.addressLine ||
    !shippingAddress?.city ||
    !shippingAddress?.state ||
    !shippingAddress?.pincode
  ) {
    throw Object.assign(new Error('Complete shipping address is required'), { statusCode: 400 });
  }

  const config = await getStoreSettings();
  const isCod = paymentMethod === 'COD';

  if (isCod && !config.codEnabled) {
    throw Object.assign(new Error('Cash on Delivery is currently disabled'), { statusCode: 400 });
  }
  if (!isCod && !config.razorpayEnabled) {
    throw Object.assign(new Error('Online payments are currently disabled'), { statusCode: 400 });
  }

  // 1. Strict Online Payment Signature + Duplicate Check
  const rzp = getRazorpayInstance();
  let rzpOrderId = '';
  let rzpPaymentId = '';

  if (!isCod) {
    if (!process.env.RAZORPAY_KEY_SECRET || !rzp) {
      throw Object.assign(
        new Error('Razorpay secret not configured on server (missing RAZORPAY_KEY_SECRET).'),
        { statusCode: 500 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentDetails || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw Object.assign(new Error('Missing payment verification parameters'), { statusCode: 400 });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSignature, razorpay_signature)) {
      throw Object.assign(
        new Error('Payment verification failed! Invalid payment signature.'),
        { statusCode: 400 }
      );
    }

    // Idempotency: Prevent creating duplicate orders for the same Razorpay payment
    const existingOrder = await Order.findOne({
      'paymentDetails.razorpayPaymentId': razorpay_payment_id,
    });
    if (existingOrder) {
      return res.status(200).json({ success: true, order: existingOrder, duplicate: true });
    }

    rzpOrderId = razorpay_order_id;
    rzpPaymentId = razorpay_payment_id;
  }

  // 2. Validate items, deduct stock atomically with rollback safety
  let subtotalAmount = 0;
  const verifiedItems = [];
  const decrementedRecords = [];
  let incrementedCouponId = null;

  const rollbackInventoryAndCoupon = async () => {
    for (const dec of decrementedRecords) {
      await Product.updateOne(
        { _id: dec.productId, 'variants._id': dec.variantId },
        { $inc: { 'variants.$.stock': dec.quantity } }
      ).catch(() => {});
    }
    if (incrementedCouponId) {
      await Coupon.updateOne({ _id: incrementedCouponId }, { $inc: { usedCount: -1 } }).catch(
        () => {}
      );
    }
  };

  try {
    for (const item of items) {
      const qty = parseValidQty(item.quantity);
      const { product, variant } = await resolveProductAndVariant(item);
      if (!product || !variant) {
        throw Object.assign(new Error('Product or colour variant not found'), { statusCode: 404 });
      }

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          variants: { $elemMatch: { _id: variant._id, stock: { $gte: qty } } },
        },
        { $inc: { 'variants.$.stock': -qty } },
        { new: true }
      );

      if (!updatedProduct) {
        throw Object.assign(
          new Error(`Sorry, "${product.name}" (${variant.colorName}) is out of stock!`),
          { statusCode: 400 }
        );
      }

      decrementedRecords.push({
        productId: product._id,
        variantId: variant._id,
        quantity: qty,
      });

      subtotalAmount += product.price * qty;
      verifiedItems.push({
        product: product._id,
        vendor: product.vendor || null,
        vendorName: product.vendorName || 'TEROVA Atelier',
        itemStatus: 'Placed',
        name: product.name,
        colorName: variant.colorName,
        sku: variant.sku,
        imageUrl: variant.imageUrl,
        price: product.price,
        quantity: qty,
      });
    }

    // 3. Apply promo code discount & shipping server-side
    const { discount, coupon } = await calculateCouponDiscount(
      couponCode,
      subtotalAmount,
      verifiedItems
    );

    if (coupon) {
      const updatedCoupon = await Coupon.findOneAndUpdate(
        { _id: coupon._id, $expr: { $lt: ['$usedCount', '$usageLimit'] } },
        { $inc: { usedCount: 1 } },
        { new: true }
      );
      if (!updatedCoupon) {
        throw Object.assign(new Error('Promo code usage limit reached'), { statusCode: 400 });
      }
      incrementedCouponId = coupon._id;
    }

    const shippingFee = subtotalAmount >= config.freeShippingThreshold ? 0 : config.flatShippingFee;
    const finalAmount = Math.max(0, subtotalAmount - discount + shippingFee);

    // 4. Verify actual Razorpay captured/authorized amount matches computed finalAmount
    if (!isCod && rzp && rzpPaymentId) {
      const payment = await rzp.payments.fetch(rzpPaymentId);
      if (
        payment.order_id !== rzpOrderId ||
        !['captured', 'authorized'].includes(payment.status) ||
        payment.amount !== Math.round(finalAmount * 100)
      ) {
        throw Object.assign(
          new Error('Payment amount or status mismatch with order total'),
          { statusCode: 400 }
        );
      }
    }

    // 5. Save Order in MongoDB
    const order = await Order.create({
      user: req.user._id,
      orderNumber: `TRV-${Date.now().toString().slice(-6)}`,
      items: verifiedItems,
      shippingAddress,
      subtotalAmount,
      shippingFee,
      couponCode: coupon ? coupon.code : '',
      discountAmount: discount,
      totalAmount: finalAmount,
      paymentMethod: isCod ? 'COD' : 'ONLINE',
      paymentStatus: isCod ? 'Pending' : 'Paid',
      paymentDetails: {
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        sandbox: false,
      },
    });

    await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });

    await logAudit({
      req,
      action: 'ORDER_PLACED',
      entity: 'Order',
      entityId: order.orderNumber,
      summary: `Order ${order.orderNumber} placed for ₹${finalAmount.toLocaleString('en-IN')} via ${order.paymentMethod}`,
    });

    sendEmailSafe({
      to: req.user.email,
      replyTo: process.env.CARE_EMAIL || 'support@terovaa.cv',
      subject: `Order Confirmed: ${order.orderNumber} — TEROVA Atelier`,
      html: `
        <h2>Thank you for your order, ${shippingAddress.fullName}!</h2>
        <p>Your order <strong>${order.orderNumber}</strong> has been successfully placed.</p>
        <p><strong>Total Amount:</strong> ₹${finalAmount.toLocaleString('en-IN')} (${order.paymentMethod})</p>
        <p><strong>Shipping Address:</strong> ${shippingAddress.addressLine}, ${shippingAddress.city} - ${shippingAddress.pincode}</p>
        <p>You can track dispatch status anytime in your TEROVA account.</p>
      `,
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    await rollbackInventoryAndCoupon();
    throw err;
  }
});

// =========================================================================
// RAZORPAY WEBHOOK HANDLER (Server-to-Server Reconciliation)
// =========================================================================
exports.razorpayWebhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];

  if (!secret || !signature) {
    return res.status(400).json({ success: false, message: 'Webhook signature missing' });
  }

  const rawBody = req.rawBody ? req.rawBody : JSON.stringify(req.body);
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  if (!timingSafeHexEqual(expected, signature)) {
    return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
  }

  const event = req.body?.event;
  const paymentEntity = req.body?.payload?.payment?.entity;

  if (event === 'payment.captured' && paymentEntity?.id) {
    await Order.updateOne(
      { 'paymentDetails.razorpayOrderId': paymentEntity.order_id },
      {
        $set: {
          paymentStatus: 'Paid',
          'paymentDetails.razorpayPaymentId': paymentEntity.id,
        },
      }
    );
  } else if (event === 'payment.failed' && paymentEntity?.order_id) {
    await Order.updateOne(
      {
        'paymentDetails.razorpayOrderId': paymentEntity.order_id,
        paymentStatus: 'Pending',
      },
      { $set: { paymentStatus: 'Failed' } }
    );
  }

  res.json({ success: true, received: true });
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
      replyTo: process.env.CARE_EMAIL || 'support@terovaa.cv',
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

  sendEmailSafe({
    to: process.env.CARE_EMAIL || 'support@terovaa.cv',
    replyTo: req.user.email,
    subject: `[${returnReq.rmaNumber}] ${type} Request — Order ${order.orderNumber}`,
    html: `<p><strong>Order:</strong> ${order.orderNumber} (₹${order.totalAmount})</p><p><strong>Customer:</strong> ${req.user.name} (${req.user.email})</p><p><strong>Reason:</strong> ${reason}</p>`,
  });

  res.status(201).json({ success: true, returnRequest: returnReq });
});

exports.getOrderInvoice = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid order ID'), { statusCode: 400 });
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });

  const isOwner = order.user?._id?.toString() === req.user._id.toString();
  const isStaffOrAdmin = ['admin', 'staff'].includes(req.user.role);
  if (!isOwner && !isStaffOrAdmin) {
    throw Object.assign(new Error('Not authorized to view this invoice'), { statusCode: 403 });
  }

  const config = await getStoreSettings();
  const gstRate = 0.12;
  const taxableValue = Math.round((order.totalAmount / (1 + gstRate)) * 100) / 100;
  const totalGst = Math.round((order.totalAmount - taxableValue) * 100) / 100;
  const isIntraState =
    String(order.shippingAddress?.state || '').toLowerCase().includes('maharashtra');

  const invoice = {
    invoiceNumber: `INV-${order.orderNumber}`,
    issuedAt: order.createdAt,
    seller: {
      legalName: config.legalEntityName || 'TEROVA Atelier',
      brandName: config.brandName || 'TEROVA',
      address: config.registeredAddress || 'Mumbai, India',
      gstin: config.gstin || 'Unregistered / Applied',
      supportEmail: config.supportEmail,
    },
    buyer: {
      name: order.shippingAddress.fullName,
      email: order.user?.email || '',
      phone: order.shippingAddress.phone,
      address: `${order.shippingAddress.addressLine}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
    },
    orderNumber: order.orderNumber,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    items: order.items,
    subtotalAmount: order.subtotalAmount || order.totalAmount,
    discountAmount: order.discountAmount || 0,
    shippingFee: order.shippingFee || 0,
    taxableValue,
    cgst: isIntraState ? Math.round((totalGst / 2) * 100) / 100 : 0,
    sgst: isIntraState ? Math.round((totalGst / 2) * 100) / 100 : 0,
    igst: isIntraState ? 0 : totalGst,
    totalAmount: order.totalAmount,
  };

  if (req.query.format === 'html') {
    const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
    const rows = (order.items || [])
      .map(
        (it) =>
          `<tr>
            <td>${it.name} (${it.colorName})</td>
            <td>${it.sku}</td>
            <td>${it.quantity}</td>
            <td>&#8377;${fmt(it.price)}</td>
            <td>&#8377;${fmt(it.price * it.quantity)}</td>
          </tr>`
      )
      .join('');

    const discountRow =
      invoice.discountAmount > 0
        ? `<p style="color:#047857;">Promo Discount${order.couponCode ? ` (${order.couponCode})` : ''}: &minus;&#8377;${fmt(invoice.discountAmount)}</p>`
        : '';

    const shippingText =
      invoice.shippingFee > 0 ? `&#8377;${fmt(invoice.shippingFee)}` : 'Free';

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${invoice.invoiceNumber}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 36px; color: #16171A; max-width: 820px; margin: 0 auto; }
    h1 { margin: 0 0 6px; font-size: 24px; letter-spacing: 0.02em; }
    .muted { color: #555; font-size: 12px; margin: 0 0 16px; }
    .meta { display: flex; justify-content: space-between; gap: 20px; margin: 18px 0; font-size: 13px; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 10px 12px; text-align: left; font-size: 13px; }
    th { background: #F7F5EE; font-weight: 700; }
    .summary { text-align: right; font-size: 13px; line-height: 1.7; }
    .grand { font-size: 18px; font-weight: 800; margin-top: 8px; padding-top: 8px; border-top: 2px solid #132617; }
  </style>
</head>
<body>
  <h1>TAX INVOICE &mdash; ${invoice.invoiceNumber}</h1>
  <p class="muted">${invoice.seller.legalName} &middot; ${invoice.seller.address} &middot; GSTIN: ${invoice.seller.gstin}</p>
  <hr style="border:none;border-top:1px solid #ddd;" />
  <div class="meta">
    <div>
      <strong>Billed To:</strong><br />
      ${invoice.buyer.name}<br />
      ${invoice.buyer.address}<br />
      Phone: ${invoice.buyer.phone}
    </div>
    <div style="text-align:right;">
      <strong>Order #:</strong> ${invoice.orderNumber}<br />
      <strong>Date:</strong> ${new Date(invoice.issuedAt).toLocaleDateString('en-IN')}<br />
      <strong>Payment:</strong> ${invoice.paymentMethod} (${invoice.paymentStatus})
    </div>
  </div>
  <table>
    <thead>
      <tr><th>Item</th><th>SKU</th><th>Qty</th><th>Rate</th><th>Total</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="summary">
    <p>Subtotal: &#8377;${fmt(invoice.subtotalAmount)}</p>
    ${discountRow}
    <p>Shipping: ${shippingText}</p>
    <p class="muted">Taxable Value: &#8377;${invoice.taxableValue} | CGST (6%): &#8377;${invoice.cgst} | SGST (6%): &#8377;${invoice.sgst} | IGST (12%): &#8377;${invoice.igst}</p>
    <div class="grand">Grand Total: &#8377;${fmt(invoice.totalAmount)} (${invoice.paymentStatus})</div>
  </div>
  <script>window.print()</script>
</body>
</html>`);
  }

  res.json({ success: true, invoice });
});