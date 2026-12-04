// server/src/controllers/adminController.js
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const StoreConfig = require('../models/StoreConfig');
const ReturnRequest = require('../models/ReturnRequest');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const { logAudit } = require('../utils/audit');
const LoginActivity = require('../models/LoginActivity');

exports.getOverview = asyncHandler(async (req, res) => {
  const [orders, products, customers, vendors, staff, returns, auditLogs] = await Promise.all([
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }),
    Product.find().sort({ displayOrder: 1, createdAt: -1 }),
    User.find({ role: 'customer' }).select('name email phone createdAt').sort({ createdAt: -1 }),
    User.find({ role: 'vendor' }).select('-password').sort({ createdAt: -1 }),
    User.find({ role: { $in: ['admin', 'staff'] } }).select('-password').sort({ createdAt: -1 }),
    ReturnRequest.find().populate('user', 'name email').sort({ createdAt: -1 }),
    AuditLog.find().sort({ createdAt: -1 }).limit(60),
  ]);

  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const aov = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const activeListings = products.filter((p) => p.isActive && p.approvalStatus === 'approved').length;
  const draftListings = products.filter((p) => !p.isActive).length;
  const pendingVendors = vendors.filter((v) => v.vendorProfile?.status === 'pending').length;
  const pendingProducts = products.filter((p) => p.approvalStatus === 'pending').length;
  const openReturns = returns.filter((r) => !['Refunded', 'Rejected'].includes(r.status)).length;

  let lowStockCount = 0;
  let soldOutCount = 0;
  const productCategoryMap = {};

  products.forEach((p) => {
    productCategoryMap[p._id.toString()] = p.categoryLabel || p.category;
    p.variants.forEach((v) => {
      if (v.stock === 0) soldOutCount += 1;
      else if (v.stock <= 5) lowStockCount += 1;
    });
  });

  // Vendor Commission Map
  const vendorCommissionMap = {};
  vendors.forEach((v) => {
    vendorCommissionMap[v._id.toString()] = v.vendorProfile?.commissionRate ?? 15;
  });

  // Last 7 Days Trend
  const dailyMap = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    dailyMap[key] = { date: key, label, revenue: 0, orders: 0 };
  }
  validOrders.forEach((o) => {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    if (dailyMap[key]) {
      dailyMap[key].revenue += o.totalAmount || 0;
      dailyMap[key].orders += 1;
    }
  });
  const dailyTrend = Object.values(dailyMap);

  const categoryRevenueMap = {};
  const topProductMap = {};
  const payoutMap = {};
  const paymentSplit = { UPI: 0, CARD: 0, COD: 0 };
  const statusCounts = { Placed: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
  let totalPlatformCommission = 0;

  orders.forEach((o) => {
    if (statusCounts[o.orderStatus] !== undefined) statusCounts[o.orderStatus] += 1;
    if (o.orderStatus === 'Cancelled') return;

    if (paymentSplit[o.paymentMethod] !== undefined) {
      paymentSplit[o.paymentMethod] += o.totalAmount || 0;
    }

    (o.items || []).forEach((item) => {
      const lineTotal = (item.price || 0) * (item.quantity || 1);
      const cat = productCategoryMap[item.product?.toString()] || 'Other';
      categoryRevenueMap[cat] = (categoryRevenueMap[cat] || 0) + lineTotal;

      if (!topProductMap[item.name]) {
        topProductMap[item.name] = { name: item.name, units: 0, revenue: 0, imageUrl: item.imageUrl };
      }
      topProductMap[item.name].units += item.quantity || 1;
      topProductMap[item.name].revenue += lineTotal;

      // Vendor Payout Ledger
      const vKey = item.vendor ? item.vendor.toString() : 'house';
      const vName = item.vendorName || 'Verdant Hide House';
      const commRate = item.vendor ? (vendorCommissionMap[vKey] ?? 15) : 0;
      const commAmt = Math.round((lineTotal * commRate) / 100);
      totalPlatformCommission += commAmt;

      if (!payoutMap[vKey]) {
        payoutMap[vKey] = {
          vendorId: vKey,
          storeName: vName,
          commissionRate: commRate,
          grossSales: 0,
          platformCommission: 0,
          netPayable: 0,
          unitsSold: 0,
        };
      }
      payoutMap[vKey].grossSales += lineTotal;
      payoutMap[vKey].platformCommission += commAmt;
      payoutMap[vKey].netPayable += lineTotal - commAmt;
      payoutMap[vKey].unitsSold += item.quantity || 1;
    });
  });

  const categorySales = Object.entries(categoryRevenueMap)
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  const topProducts = Object.values(topProductMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const vendorPayouts = Object.values(payoutMap).sort((a, b) => b.grossSales - a.grossSales);

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalPlatformCommission,
      aov,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      totalVendors: vendors.length,
      pendingVendors,
      pendingProducts,
      openReturns,
      activeListings,
      draftListings,
      lowStockCount,
      soldOutCount,
    },
    analytics: {
      dailyTrend,
      categorySales,
      topProducts,
      paymentSplit,
      statusCounts,
    },
    orders,
    products,
    customers,
    vendors,
    staff,
    vendorPayouts,
    returns,
    auditLogs,
  });
});

exports.updateVendorStatus = asyncHandler(async (req, res) => {
  const { status, commissionRate } = req.body;
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw Object.assign(new Error('Vendor not found'), { statusCode: 404 });

  if (status) user.vendorProfile.status = status;
  if (commissionRate !== undefined) user.vendorProfile.commissionRate = Number(commissionRate);
  await user.save();

  await logAudit({
    req,
    action: 'VENDOR_UPDATE',
    entity: 'Vendor',
    entityId: user._id,
    summary: `Vendor "${user.vendorProfile.storeName}" set to ${user.vendorProfile.status} (${user.vendorProfile.commissionRate}% fee)`,
  });

  res.json({ success: true, vendor: user });
});

exports.moderateProduct = asyncHandler(async (req, res) => {
  const { approvalStatus } = req.body;
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { approvalStatus, isActive: approvalStatus === 'approved' },
    { new: true }
  );
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'PRODUCT_MODERATION',
    entity: 'Product',
    entityId: product._id,
    summary: `Product "${product.name}" marked ${approvalStatus}`,
  });

  res.json({ success: true, product });
});

// Quick SKU Stock Adjustment
exports.adjustInventory = asyncHandler(async (req, res) => {
  const { productId, variantId, newStock, reason = 'Manual Adjustment' } = req.body;
  if (Number(newStock) < 0) {
    throw Object.assign(new Error('Stock cannot be negative'), { statusCode: 400 });
  }

  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  const variant = product.variants.id(variantId);
  if (!variant) throw Object.assign(new Error('Variant not found'), { statusCode: 404 });

  const prevStock = variant.stock;
  variant.stock = Number(newStock);
  await product.save();

  await logAudit({
    req,
    action: 'STOCK_ADJUST',
    entity: 'ProductVariant',
    entityId: variant.sku,
    summary: `SKU ${variant.sku} (${product.name}) stock ${prevStock} → ${variant.stock} (${reason})`,
  });

  res.json({ success: true, product });
});

// Manage Return / Refund Requests
exports.updateReturnStatus = asyncHandler(async (req, res) => {
  const { status, refundReference, adminNote } = req.body;
  const ret = await ReturnRequest.findByIdAndUpdate(
    req.params.id,
    { status, refundReference, adminNote },
    { new: true, runValidators: true }
  ).populate('user', 'name email');

  if (!ret) throw Object.assign(new Error('Return request not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'RETURN_UPDATE',
    entity: 'ReturnRequest',
    entityId: ret.rmaNumber,
    summary: `${ret.rmaNumber} (${ret.orderNumber}) moved to ${status}${refundReference ? ` · Ref: ${refundReference}` : ''}`,
  });

  res.json({ success: true, returnRequest: ret });
});

// Super Admin: Assign Staff / Admin Role
exports.updateStaffRole = asyncHandler(async (req, res) => {
  const { email, role, staffDepartment } = req.body;
  const target = await User.findOne({ email: email.toLowerCase().trim() }).select('-password');
  if (!target) throw Object.assign(new Error('No registered user found with that email'), { statusCode: 404 });

  target.role = role;
  target.staffDepartment = role === 'staff' ? staffDepartment || 'Operations' : '';
  await target.save();

  await logAudit({
    req,
    action: 'STAFF_ROLE_CHANGE',
    entity: 'User',
    entityId: target._id,
    summary: `Assigned ${target.email} role=${role}${target.staffDepartment ? ` (${target.staffDepartment})` : ''}`,
  });

  res.json({ success: true, user: target });
});

exports.getSettings = asyncHandler(async (req, res) => {
  let config = await StoreConfig.findOne();
  if (!config) config = await StoreConfig.create({});
  res.json({ success: true, config });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  let config = await StoreConfig.findOne();
  if (!config) {
    config = await StoreConfig.create(req.body);
  } else {
    Object.assign(config, req.body);
    await config.save();
  }

  await logAudit({
    req,
    action: 'SETTINGS_UPDATE',
    entity: 'StoreConfig',
    summary: `Updated store configuration (COD=${config.codEnabled}, FreeShip=₹${config.freeShippingThreshold})`,
  });

  res.json({ success: true, config });
});

exports.getLoginActivity = asyncHandler(async (req, res) => {
  const logs = await LoginActivity.find().sort({ createdAt: -1 }).limit(100);
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = logs.filter((l) => new Date(l.createdAt) >= last24h);

  const failedByEmail = {};
  recent
    .filter((l) => l.status === 'FAILED')
    .forEach((l) => {
      failedByEmail[l.email] = (failedByEmail[l.email] || 0) + 1;
    });

  const suspiciousAccounts = Object.entries(failedByEmail)
    .filter(([, count]) => count >= 3)
    .map(([email, attempts]) => ({ email, attempts }));

  res.json({
    success: true,
    summary: {
      success24h: recent.filter((l) => l.status === 'SUCCESS').length,
      failed24h: recent.filter((l) => l.status === 'FAILED').length,
      suspiciousAccounts,
    },
    logs,
  });
});