// server/src/controllers/vendorController.js
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const ReturnRequest = require('../models/ReturnRequest');
const SupportCase = require('../models/SupportCase');
const asyncHandler = require('../utils/asyncHandler');

// Replace exports.applyAsVendor in server/src/controllers/vendorController.js
exports.applyAsVendor = asyncHandler(async (req, res) => {
  const b = req.body;

  if (!b.businessName || !b.storeName || !b.ownerName || !b.businessEmail) {
    throw Object.assign(new Error('Business name, brand name, owner & email are required'), { statusCode: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(String(b.contactPhone || '').trim())) {
    throw Object.assign(new Error('Enter a valid 10-digit Indian mobile number'), { statusCode: 400 });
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
    throw Object.assign(new Error('Enter a valid 10-character PAN (e.g. ABCDE1234F)'), { statusCode: 400 });
  }
  if (b.gstRegistered && !/^[0-9A-Z]{15}$/.test(String(b.gstin || '').toUpperCase().trim())) {
    throw Object.assign(new Error('Enter a valid 15-character GSTIN'), { statusCode: 400 });
  }

  const user = await User.findById(req.user._id);
  if (user.role === 'admin') {
    throw Object.assign(new Error('Super Admin cannot apply as vendor'), { statusCode: 400 });
  }

  const slug = b.storeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  user.role = 'vendor';
  user.vendorProfile = {
    ...(user.vendorProfile?.toObject ? user.vendorProfile.toObject() : {}),
    businessName: b.businessName.trim(),
    storeName: b.storeName.trim(),
    slug,
    vendorType: b.vendorType || 'Plant-Based Leather Brand',
    ownerName: b.ownerName.trim(),
    businessEmail: b.businessEmail.toLowerCase().trim(),
    contactPhone: b.contactPhone.trim(),
    businessAddress: b.businessAddress,
    city: b.city,
    state: b.state,
    pincode: b.pincode,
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
    panNumber: b.panNumber.toUpperCase().trim(),
    panDocUrl: b.panDocUrl || '',
    gstRegistered: Boolean(b.gstRegistered),
    gstin: b.gstRegistered ? b.gstin.toUpperCase().trim() : '',
    gstDocUrl: b.gstRegistered ? b.gstDocUrl || '' : '',
    warehouseAddress: b.warehouseAddress || b.businessAddress,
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

  const [products, rawOrders, supportTickets] = await Promise.all([
    Product.find({ vendor: req.user._id }).sort({ createdAt: -1 }),
    Order.find({ 'items.vendor': req.user._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 }),
    SupportCase.find({ email: req.user.email }).sort({ createdAt: -1 }),
  ]);

  const orderIds = rawOrders.map((o) => o._id);
  const returns = await ReturnRequest.find({ order: { $in: orderIds } })
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  let grossSales = 0;
  let newOrdersCount = 0;
  let deliveredCount = 0;
  const topProductMap = {};

  // 7-day trend map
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

    if (order.orderStatus !== 'Cancelled') {
      grossSales += mySubtotal;
      const dayKey = new Date(order.createdAt).toISOString().slice(0, 10);
      if (dailyMap[dayKey]) {
        dailyMap[dayKey].revenue += mySubtotal;
        dailyMap[dayKey].orders += 1;
      }
    }

    myItems.forEach((it) => {
      if (it.itemStatus === 'Placed') newOrdersCount += 1;
      if (it.itemStatus === 'Delivered') deliveredCount += 1;
      if (it.itemStatus !== 'Cancelled') {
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
      items: myItems,
      vendorSubtotal: mySubtotal,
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

  const platformFee = Math.round((grossSales * commissionRate) / 100);
  const netPayout = grossSales - platformFee;
  const aov = vendorOrders.length > 0 ? Math.round(grossSales / vendorOrders.length) : 0;

  res.json({
    success: true,
    vendorProfile: req.user.vendorProfile,
    stats: {
      grossSales,
      commissionRate,
      platformFee,
      netPayout,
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
    returns,
    supportTickets,
  });
});

exports.updateVendorSettings = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { storeName, description, gstin, contactPhone, bankDetails, shippingSettings, notifications } =
    req.body;

  if (storeName) user.vendorProfile.storeName = storeName;
  if (description !== undefined) user.vendorProfile.description = description;
  if (gstin !== undefined) user.vendorProfile.gstin = gstin;
  if (contactPhone !== undefined) user.vendorProfile.contactPhone = contactPhone;
  if (bankDetails) user.vendorProfile.bankDetails = { ...user.vendorProfile.bankDetails, ...bankDetails };
  if (shippingSettings)
    user.vendorProfile.shippingSettings = {
      ...user.vendorProfile.shippingSettings,
      ...shippingSettings,
    };
  if (notifications)
    user.vendorProfile.notifications = { ...user.vendorProfile.notifications, ...notifications };

  await user.save();
  res.json({ success: true, vendorProfile: user.vendorProfile });
});

exports.adjustVendorStock = asyncHandler(async (req, res) => {
  const { productId, variantId, newStock } = req.body;
  if (Number(newStock) < 0) {
    throw Object.assign(new Error('Stock cannot be negative'), { statusCode: 400 });
  }
  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (product.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
  }
  const variant = product.variants.id(variantId);
  if (!variant) throw Object.assign(new Error('Variant not found'), { statusCode: 404 });

  variant.stock = Number(newStock);
  await product.save();
  res.json({ success: true, product });
});

exports.raiseVendorSupportTicket = asyncHandler(async (req, res) => {
  const { topic, message, orderNumber = '' } = req.body;
  if (!message || message.trim().length < 5) {
    throw Object.assign(new Error('Message must be at least 5 characters'), { statusCode: 400 });
  }
  const ticket = await SupportCase.create({
    caseNumber: `VND-${Date.now().toString().slice(-6)}`,
    name: `${req.user.vendorProfile?.storeName || req.user.name} (Vendor)`,
    email: req.user.email,
    orderNumber,
    topic: topic || 'Other',
    message: message.trim(),
  });
  res.status(201).json({ success: true, ticket });
});

exports.createVendorProduct = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    vendor: req.user._id,
    vendorName: req.user.vendorProfile?.storeName || req.user.name,
    approvalStatus: 'pending',
    featuredInShowcase: false,
  };
  const product = await Product.create(payload);
  res.status(201).json({ success: true, product });
});

exports.updateVendorProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  if (product.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Not authorized to edit another vendor product'), { statusCode: 403 });
  }
  const { approvalStatus, vendor, vendorName, featuredInShowcase, ...safeUpdate } = req.body;
  Object.assign(product, safeUpdate);
  await product.save();
  res.json({ success: true, product });
});

exports.deleteVendorProduct = asyncHandler(async (req, res) => {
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
  const { itemStatus, trackingNumber } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });

  const item = order.items.id(itemId);
  if (!item || item.vendor?.toString() !== req.user._id.toString()) {
    throw Object.assign(new Error('Order item not found for your store'), { statusCode: 403 });
  }

  if (itemStatus) item.itemStatus = itemStatus;
  if (trackingNumber !== undefined) item.trackingNumber = trackingNumber;
  await order.save();

  res.json({ success: true, item });
});