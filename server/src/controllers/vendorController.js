// server/src/controllers/vendorController.js
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Payout = require('../models/Payout');
const ReturnRequest = require('../models/ReturnRequest');
const SupportCase = require('../models/SupportCase');
const asyncHandler = require('../utils/asyncHandler');
const { sendEmailSafe } = require('../utils/mailer');

const pick = (obj = {}, keys = []) => {
  const out = {};
  for (const k of keys) {
    if (obj[k] !== undefined) out[k] = obj[k];
  }
  return out;
};

const VENDOR_PRODUCT_FIELDS = [
  'name',
  'slug',
  'category',
  'categoryLabel',
  'material',
  'materialOrigin',
  'tagline',
  'description',
  'careInstructions',
  'dimensions',
  'price',
  'specs',
  'componentBreakdown',
  'variants',
];

const ALLOWED_ITEM_STATUSES = [
  'Placed',
  'Processing',
  'Ready to Ship',
  'Shipped',
  'Delivered',
  'Cancelled',
];

exports.applyAsVendor = asyncHandler(async (req, res) => {
  const b = req.body;

  if (!b.businessName || !b.storeName || !b.ownerName || !b.businessEmail) {
    throw Object.assign(
      new Error('Business name, brand name, owner & email are required'),
      { statusCode: 400 }
    );
  }
  if (!/^[6-9]\d{9}$/.test(String(b.contactPhone || '').trim())) {
    throw Object.assign(new Error('Enter a valid 10-digit Indian mobile number'), {
      statusCode: 400,
    });
  }
  if (!/^\d{6}$/.test(String(b.pincode || '').trim())) {
    throw Object.assign(new Error('Enter a valid 6-digit PIN code'), { statusCode: 400 });
  }
  if (!Array.isArray(b.categories) || b.categories.length === 0) {
    throw Object.assign(new Error('Select at least one product category'), { statusCode: 400 });
  }
  if (!Array.isArray(b.materialTypes) || b.materialTypes.length === 0 || !b.materialComposition) {
    throw Object.assign(
      new Error('Please select your plant-based materials and disclose actual composition'),
      { statusCode: 400 }
    );
  }
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(String(b.panNumber || '').toUpperCase().trim())) {
    throw Object.assign(new Error('Enter a valid 10-character PAN (e.g. ABCDE1234F)'), {
      statusCode: 400,
    });
  }
  if (b.gstRegistered && !/^[0-9A-Z]{15}$/.test(String(b.gstin || '').toUpperCase().trim())) {
    throw Object.assign(new Error('Enter a valid 15-character GSTIN'), { statusCode: 400 });
  }

  const user = await User.findById(req.user._id);
  if (['admin', 'staff'].includes(user.role)) {
    throw Object.assign(new Error('Admin or Staff accounts cannot apply as vendor'), {
      statusCode: 400,
    });
  }

  const slug = String(b.storeName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  user.role = 'vendor';
  user.vendorProfile = {
    ...(user.vendorProfile?.toObject ? user.vendorProfile.toObject() : {}),
    businessName: String(b.businessName).trim(),
    storeName: String(b.storeName).trim(),
    slug,
    vendorType: b.vendorType || 'Plant-Based Leather Brand',
    ownerName: String(b.ownerName).trim(),
    businessEmail: String(b.businessEmail).toLowerCase().trim(),
    contactPhone: String(b.contactPhone).trim(),
    businessAddress: b.businessAddress || '',
    city: b.city || '',
    state: b.state || '',
    pincode: String(b.pincode).trim(),
    country: b.country || 'India',
    websiteUrl: b.websiteUrl || '',
    instagramUrl: b.instagramUrl || '',

    brandLogo: b.brandLogo || '',
    description: b.description || '',
    categories: b.categories,
    manufacturingType: b.manufacturingType || 'In-house Manufacturing',
    materialTypes: b.materialTypes,
    materialComposition: b.materialComposition,
    materialSupplier: b.materialSupplier || '',
    materialCertUrl: b.materialCertUrl || '',

    registrationType: b.registrationType || 'Sole Proprietorship',
    panNumber: String(b.panNumber).toUpperCase().trim(),
    panDocUrl: b.panDocUrl || '',
    gstRegistered: Boolean(b.gstRegistered),
    gstin: b.gstRegistered ? String(b.gstin).toUpperCase().trim() : '',
    gstDocUrl: b.gstRegistered ? b.gstDocUrl || '' : '',
    warehouseAddress: b.warehouseAddress || b.businessAddress || '',
    dispatchTime: b.dispatchTime || '1–2 Business Days',
    acceptsReturns: b.acceptsReturns !== false,

    commissionRate: user.vendorProfile?.commissionRate ?? 15,
    status: 'pending',
  };

  await user.save();
  res.json({
    success: true,
    message: 'Vendor application submitted! Awaiting Super Admin review.',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      vendorProfile: user.vendorProfile,
    },
  });
});

exports.getVendorDashboard = asyncHandler(async (req, res) => {
  const vendorId = req.user._id.toString();
  const commissionRate = req.user.vendorProfile?.commissionRate ?? 15;

  const [products, rawOrders, supportTickets, settledPayouts] = await Promise.all([
    Product.find({ vendor: req.user._id }).sort({ createdAt: -1 }).lean(),
    Order.find({ 'items.vendor': req.user._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 }),
    SupportCase.find({ email: req.user.email }).sort({ createdAt: -1 }).lean(),
    Payout.find({ vendor: req.user._id, status: 'Paid' }).sort({ paidAt: -1 }).lean(),
  ]);

  const orderIds = rawOrders.map((o) => o._id);
  const returns = await ReturnRequest.find({ order: { $in: orderIds } })
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  let grossSales = 0;
  let discountShare = 0;
  let newOrdersCount = 0;
  let deliveredCount = 0;
  const topProductMap = {};

  const dailyMap = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    dailyMap[key] = { date: key, label, revenue: 0, orders: 0 };
  }

  const vendorOrders = rawOrders.map((order) => {
    const myItems = order.items.filter(
      (i) => i.vendor && i.vendor.toString() === vendorId
    );
    const mySubtotal = myItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const orderSubtotal =
      order.subtotalAmount ||
      order.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const orderDiscount = order.discountAmount || 0;
    const myDiscountShare =
      orderSubtotal > 0 ? Math.round((mySubtotal / orderSubtotal) * orderDiscount) : 0;
    const myNetSale = Math.max(0, mySubtotal - myDiscountShare);

    const isValidSale =
      order.orderStatus !== 'Cancelled' && order.paymentStatus !== 'Refunded';

    if (isValidSale) {
      grossSales += mySubtotal;
      discountShare += myDiscountShare;
      const dayKey = new Date(order.createdAt).toISOString().slice(0, 10);
      if (dailyMap[dayKey]) {
        dailyMap[dayKey].revenue += myNetSale;
        dailyMap[dayKey].orders += 1;
      }
    }

    myItems.forEach((it) => {
      if (it.itemStatus === 'Placed') newOrdersCount += 1;
      if (it.itemStatus === 'Delivered') deliveredCount += 1;
      if (isValidSale && it.itemStatus !== 'Cancelled') {
        if (!topProductMap[it.name]) {
          topProductMap[it.name] = { name: it.name, units: 0, revenue: 0, imageUrl: it.imageUrl };
        }
        topProductMap[it.name].units += it.quantity;
        topProductMap[it.name].revenue += it.price * it.quantity;
      }
    });

    return {
      _id: order._id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      customerName: order.user?.name || order.shippingAddress?.fullName,
      city: order.shippingAddress?.city,
      pincode: order.shippingAddress?.pincode,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      items: myItems,
      vendorSubtotal: mySubtotal,
      vendorNetSale: myNetSale,
    };
  });

  let lowStockCount = 0;
  let soldOutCount = 0;
  products.forEach((p) => {
    (p.variants || []).forEach((v) => {
      if (v.stock === 0) soldOutCount += 1;
      else if (v.stock <= 5) lowStockCount += 1;
    });
  });

  const netSales = Math.max(0, grossSales - discountShare);
  const platformFee = Math.round((netSales * commissionRate) / 100);
  const netPayout = netSales - platformFee;
  const paidOut = settledPayouts.reduce((s, p) => s + (p.amount || 0), 0);
  const balanceDue = Math.max(0, netPayout - paidOut);
  const aov = vendorOrders.length > 0 ? Math.round(netSales / vendorOrders.length) : 0;

  res.json({
    success: true,
    vendorProfile: req.user.vendorProfile,
    stats: {
      grossSales,
      discountShare,
      netSales,
      commissionRate,
      platformFee,
      netPayout,
      paidOut,
      balanceDue,
      aov,
      totalProducts: products.length,
      approvedProducts: products.filter((p) => p.approvalStatus === 'approved').length,
      pendingProducts: products.filter((p) => p.approvalStatus === 'pending').length,
      rejectedProducts: products.filter((p) => p.approvalStatus === 'rejected').length,
      lowStockCount,
      soldOutCount,
      totalOrders: vendorOrders.length,
      newOrdersCount,
      deliveredCount,
      openReturns: returns.filter((r) => !['Refunded', 'Rejected'].includes(r.status)).length,
    },
    analytics: {
      dailyTrend: Object.values(dailyMap),
      topProducts: Object.values(topProductMap)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5),
    },
    products,
    orders: vendorOrders,
    payouts: settledPayouts,
    returns,
    supportTickets,
  });
});

exports.updateVendorSettings = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const {
    storeName,
    description,
    gstin,
    contactPhone,
    bankDetails,
    shippingSettings,
    notifications,
  } = req.body;

  if (storeName && String(storeName).trim().length >= 2) {
    const cleanStoreName = String(storeName).trim();
    user.vendorProfile.storeName = cleanStoreName;
    await Product.updateMany(
      { vendor: req.user._id },
      { $set: { vendorName: cleanStoreName } }
    );
  }
  if (description !== undefined) user.vendorProfile.description = String(description).trim();
  if (gstin !== undefined) {
    const cleanGstin = String(gstin).toUpperCase().trim();
    if (cleanGstin && !/^[0-9A-Z]{15}$/.test(cleanGstin)) {
      throw Object.assign(new Error('Invalid 15-character GSTIN'), { statusCode: 400 });
    }
    user.vendorProfile.gstin = cleanGstin;
  }
  if (contactPhone !== undefined) {
    const cleanPhone = String(contactPhone).trim();
    if (cleanPhone && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      throw Object.assign(new Error('Enter a valid 10-digit Indian mobile number'), {
        statusCode: 400,
      });
    }
    user.vendorProfile.contactPhone = cleanPhone;
  }
  if (bankDetails && typeof bankDetails === 'object') {
    user.vendorProfile.bankDetails = {
      ...user.vendorProfile.bankDetails,
      ...pick(bankDetails, ['accountHolder', 'bankName', 'accountNumber', 'ifsc', 'upiId']),
    };
  }
  if (shippingSettings && typeof shippingSettings === 'object') {
    user.vendorProfile.shippingSettings = {
      ...user.vendorProfile.shippingSettings,
      ...pick(shippingSettings, ['dispatchDays', 'freeShippingAbove', 'returnPolicyNote']),
    };
  }
  if (notifications && typeof notifications === 'object') {
    user.vendorProfile.notifications = {
      ...user.vendorProfile.notifications,
      ...pick(notifications, ['emailOnOrder', 'lowStockAlert']),
    };
  }

  await user.save();
  res.json({ success: true, vendorProfile: user.vendorProfile });
});

exports.adjustVendorStock = asyncHandler(async (req, res) => {
  const { productId, variantId, newStock } = req.body;
  if (
    !mongoose.Types.ObjectId.isValid(productId) ||
    !mongoose.Types.ObjectId.isValid(variantId)
  ) {
    throw Object.assign(new Error('Valid product and variant IDs required'), { statusCode: 400 });
  }

  const parsedStock = Number(newStock);
  if (!Number.isInteger(parsedStock) || parsedStock < 0) {
    throw Object.assign(new Error('Stock must be a non-negative whole number'), {
      statusCode: 400,
    });
  }

  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (product.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }

  const variant = product.variants.id(variantId);
  if (!variant) throw Object.assign(new Error('Variant not found'), { statusCode: 404 });

  variant.stock = parsedStock;
  await product.save();
  res.json({ success: true, product });
});

exports.raiseVendorSupportTicket = asyncHandler(async (req, res) => {
  const { topic, message, orderNumber = '' } = req.body;
  if (!message || String(message).trim().length < 5) {
    throw Object.assign(new Error('Message must be at least 5 characters'), { statusCode: 400 });
  }
  const ticket = await SupportCase.create({
    caseNumber: `VND-${Date.now().toString().slice(-6)}`,
    name: `${req.user.vendorProfile?.storeName || req.user.name} (Vendor)`,
    email: req.user.email,
    orderNumber: String(orderNumber || '').trim(),
    topic: topic || 'Other',
    message: String(message).trim(),
  });
  res.status(201).json({ success: true, ticket });
});

exports.createVendorProduct = asyncHandler(async (req, res) => {
  const safeBody = pick(req.body, VENDOR_PRODUCT_FIELDS);
  const payload = {
    ...safeBody,
    vendor: req.user._id,
    vendorName: req.user.vendorProfile?.storeName || req.user.name,
    approvalStatus: 'pending',
    isActive: false,
    featuredInShowcase: false,
  };
  const product = await Product.create(payload);
  res.status(201).json({ success: true, product });
});

exports.updateVendorProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid product ID'), { statusCode: 400 });
  }
  const product = await Product.findById(req.params.id);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (product.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Not authorized to edit another vendor product'), {
      statusCode: 403,
    });
  }

  const safeUpdate = pick(req.body, VENDOR_PRODUCT_FIELDS);

  // Require admin re-approval if core identity or material disclosures are altered
  const requiresReapproval =
    safeUpdate.name !== undefined ||
    safeUpdate.material !== undefined ||
    safeUpdate.componentBreakdown !== undefined;

  Object.assign(product, safeUpdate);
  if (requiresReapproval) {
    product.approvalStatus = 'pending';
    product.isActive = false;
  }

  await product.save();
  res.json({ success: true, product });
});

exports.deleteVendorProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid product ID'), { statusCode: 400 });
  }
  const product = await Product.findById(req.params.id);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (product.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }
  await product.deleteOne();
  res.json({ success: true, message: 'Product removed' });
});

exports.updateVendorOrderItem = asyncHandler(async (req, res) => {
  const { orderId, itemId } = req.params;
  if (
    !mongoose.Types.ObjectId.isValid(orderId) ||
    !mongoose.Types.ObjectId.isValid(itemId)
  ) {
    throw Object.assign(new Error('Invalid order or item ID'), { statusCode: 400 });
  }

  const { itemStatus, trackingNumber } = req.body;
  if (itemStatus && !ALLOWED_ITEM_STATUSES.includes(itemStatus)) {
    throw Object.assign(new Error('Invalid item status'), { statusCode: 400 });
  }

  const order = await Order.findById(orderId).populate('user', 'name email');
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  if (order.orderStatus === 'Cancelled' || order.paymentStatus === 'Refunded') {
    throw Object.assign(new Error('Cancelled or refunded orders cannot be modified'), {
      statusCode: 400,
    });
  }

  const item = order.items.id(itemId);
  if (!item || item.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Order item not found for your store'), { statusCode: 403 });
  }

  if (itemStatus) item.itemStatus = itemStatus;
  if (trackingNumber !== undefined) item.trackingNumber = String(trackingNumber).trim();

  // Sync overall order tracking & status when single/all items move forward
  const allStatuses = order.items.map((i) => i.itemStatus);
  if (allStatuses.every((s) => s === 'Delivered')) {
    order.orderStatus = 'Delivered';
  } else if (allStatuses.every((s) => ['Shipped', 'Delivered'].includes(s))) {
    order.orderStatus = 'Shipped';
    if (!order.trackingNumber && item.trackingNumber) {
      order.trackingNumber = item.trackingNumber;
    }
  } else if (allStatuses.some((s) => ['Processing', 'Ready to Ship', 'Shipped'].includes(s))) {
    if (order.orderStatus === 'Placed') order.orderStatus = 'Processing';
  }

  await order.save();

  if (order.user?.email && itemStatus && ['Shipped', 'Delivered'].includes(itemStatus)) {
    sendEmailSafe({
      to: order.user.email,
      subject: `Item Update for Order ${order.orderNumber}: ${itemStatus}`,
      html: `<p>Your item <strong>${item.name}</strong> in order <strong>${order.orderNumber}</strong> is now <strong>${itemStatus}</strong>.${item.trackingNumber ? ` Tracking Number: <strong>${item.trackingNumber}</strong>` : ''}</p>`,
    });
  }

  res.json({ success: true, item, orderStatus: order.orderStatus });
});