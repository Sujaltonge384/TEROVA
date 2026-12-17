// server/src/controllers/adminController.js
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const StoreConfig = require('../models/StoreConfig');
const ReturnRequest = require('../models/ReturnRequest');
const AuditLog = require('../models/AuditLog');
const LoginActivity = require('../models/LoginActivity');
const Payout = require('../models/Payout');
const asyncHandler = require('../utils/asyncHandler');
const { logAudit } = require('../utils/audit');
const { sendEmailSafe } = require('../utils/mailer');

const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

exports.getOverview = asyncHandler(async (req, res) => {
  const [
    recentOrders,
    products,
    customers,
    vendors,
    staff,
    returns,
    auditLogs,
    payoutsSettled,
    lifetimeAgg,
  ] = await Promise.all([
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(250).lean(),
    Product.find().sort({ displayOrder: 1, createdAt: -1 }).lean(),
    User.find({ role: 'customer' })
      .select('name email phone createdAt')
      .sort({ createdAt: -1 })
      .limit(250)
      .lean(),
    User.find({ role: 'vendor' }).select('-password').sort({ createdAt: -1 }).lean(),
    User.find({ role: { $in: ['admin', 'staff'] } }).select('-password').sort({ createdAt: -1 }).lean(),
    ReturnRequest.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(200).lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(60).lean(),
    Payout.find({ status: 'Paid' }).sort({ paidAt: -1 }).lean(),
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          validRevenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$orderStatus', 'Cancelled'] },
                    { $ne: ['$paymentStatus', 'Refunded'] },
                  ],
                },
                '$totalAmount',
                0,
              ],
            },
          },
          validCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$orderStatus', 'Cancelled'] },
                    { $ne: ['$paymentStatus', 'Refunded'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const agg = lifetimeAgg[0] || { totalOrders: 0, validRevenue: 0, validCount: 0 };
  const totalRevenue = agg.validRevenue || 0;
  const aov = agg.validCount > 0 ? Math.round(totalRevenue / agg.validCount) : 0;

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
    (p.variants || []).forEach((v) => {
      if (v.stock === 0) soldOutCount += 1;
      else if (v.stock <= 5) lowStockCount += 1;
    });
  });

  const vendorCommissionMap = {};
  vendors.forEach((v) => {
    vendorCommissionMap[v._id.toString()] = v.vendorProfile?.commissionRate ?? 15;
  });

  const settledByVendor = {};
  payoutsSettled.forEach((p) => {
    const k = p.vendor.toString();
    settledByVendor[k] = (settledByVendor[k] || 0) + (p.amount || 0);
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

  recentOrders.forEach((o) => {
    if (o.orderStatus === 'Cancelled' || o.paymentStatus === 'Refunded') return;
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
  const paymentSplit = { ONLINE: 0, UPI: 0, CARD: 0, COD: 0 };
  const statusCounts = { Placed: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
  let totalPlatformCommission = 0;

  recentOrders.forEach((o) => {
    if (statusCounts[o.orderStatus] !== undefined) statusCounts[o.orderStatus] += 1;
    if (o.orderStatus === 'Cancelled' || o.paymentStatus === 'Refunded') return;

    if (paymentSplit[o.paymentMethod] !== undefined) {
      paymentSplit[o.paymentMethod] += o.totalAmount || 0;
    }

    const orderSubtotal =
      o.subtotalAmount ||
      (o.items || []).reduce((s, it) => s + (it.price || 0) * (it.quantity || 1), 0);
    const orderDiscount = o.discountAmount || 0;

    (o.items || []).forEach((item) => {
      const lineGross = (item.price || 0) * (item.quantity || 1);
      const proratedDiscount =
        orderSubtotal > 0 ? Math.round((lineGross / orderSubtotal) * orderDiscount) : 0;
      const netLineSale = Math.max(0, lineGross - proratedDiscount);

      const cat = productCategoryMap[item.product?.toString()] || 'Other';
      categoryRevenueMap[cat] = (categoryRevenueMap[cat] || 0) + netLineSale;

      if (!topProductMap[item.name]) {
        topProductMap[item.name] = { name: item.name, units: 0, revenue: 0, imageUrl: item.imageUrl };
      }
      topProductMap[item.name].units += item.quantity || 1;
      topProductMap[item.name].revenue += netLineSale;

      // Accurate Vendor Payout Ledger (Net after coupon discount share)
      const vKey = item.vendor ? item.vendor.toString() : 'house';
      const vName = item.vendorName || 'TEROVA Atelier';
      const commRate = item.vendor ? (vendorCommissionMap[vKey] ?? 15) : 0;
      const commAmt = Math.round((netLineSale * commRate) / 100);
      totalPlatformCommission += commAmt;

      if (!payoutMap[vKey]) {
        const paidOut = settledByVendor[vKey] || 0;
        payoutMap[vKey] = {
          vendorId: vKey,
          storeName: vName,
          commissionRate: commRate,
          grossSales: 0,
          discountShare: 0,
          platformCommission: 0,
          netPayable: 0,
          paidOut,
          balanceDue: 0,
          unitsSold: 0,
        };
      }
      payoutMap[vKey].grossSales += lineGross;
      payoutMap[vKey].discountShare += proratedDiscount;
      payoutMap[vKey].platformCommission += commAmt;
      payoutMap[vKey].netPayable += netLineSale - commAmt;
      payoutMap[vKey].balanceDue = Math.max(0, payoutMap[vKey].netPayable - payoutMap[vKey].paidOut);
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

  const canViewFinancials =
    req.user.role === 'admin' || req.user.staffDepartment === 'Finance';

  const safeVendors = canViewFinancials
    ? vendors
    : vendors.map((v) => ({
        ...v,
        vendorProfile: v.vendorProfile
          ? {
              ...v.vendorProfile,
              panNumber: v.vendorProfile.panNumber ? 'REDACTED' : '',
              panDocUrl: '',
              gstDocUrl: '',
              bankDetails: {},
            }
          : {},
      }));

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalPlatformCommission: canViewFinancials ? totalPlatformCommission : 0,
      aov,
      totalOrders: agg.totalOrders || recentOrders.length,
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
    orders: recentOrders,
    products,
    customers,
    vendors: safeVendors,
    staff,
    vendorPayouts: canViewFinancials ? vendorPayouts : [],
    payoutsSettled: canViewFinancials ? payoutsSettled : [],
    returns,
    auditLogs: req.user.role === 'admin' ? auditLogs : [],
  });
});

exports.recordVendorPayout = asyncHandler(async (req, res) => {
  const { vendorId, amount, utrNumber, note = '' } = req.body;
  if (!mongoose.Types.ObjectId.isValid(vendorId)) {
    throw Object.assign(new Error('Valid vendor ID required'), { statusCode: 400 });
  }
  const parsedAmount = Number(amount);
  if (!parsedAmount || parsedAmount <= 0) {
    throw Object.assign(new Error('Payout amount must be greater than 0'), { statusCode: 400 });
  }
  if (!String(utrNumber || '').trim()) {
    throw Object.assign(new Error('Bank UTR / Reference number is required'), { statusCode: 400 });
  }

  const vendor = await User.findById(vendorId);
  if (!vendor || vendor.role !== 'vendor') {
    throw Object.assign(new Error('Vendor not found'), { statusCode: 404 });
  }

  const payout = await Payout.create({
    vendor: vendor._id,
    storeName: vendor.vendorProfile?.storeName || vendor.name,
    amount: parsedAmount,
    utrNumber: String(utrNumber).trim(),
    note: String(note).trim(),
    recordedBy: req.user._id,
  });

  await logAudit({
    req,
    action: 'VENDOR_PAYOUT_RECORDED',
    entity: 'Payout',
    entityId: payout._id,
    summary: `Settled ₹${parsedAmount.toLocaleString('en-IN')} to ${payout.storeName} (UTR: ${payout.utrNumber})`,
  });

  res.status(201).json({ success: true, payout });
});

exports.updateVendorStatus = asyncHandler(async (req, res) => {
  const { status, commissionRate } = req.body;
  const allowedStatuses = ['none', 'pending', 'approved', 'suspended'];
  if (status && !allowedStatuses.includes(status)) {
    throw Object.assign(new Error('Invalid vendor status'), { statusCode: 400 });
  }

  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw Object.assign(new Error('Vendor not found'), { statusCode: 404 });

  if (status) user.vendorProfile.status = status;
  if (commissionRate !== undefined) {
    const rate = Number(commissionRate);
    if (Number.isNaN(rate) || rate < 0 || rate > 100) {
      throw Object.assign(new Error('Commission rate must be between 0 and 100'), { statusCode: 400 });
    }
    user.vendorProfile.commissionRate = rate;
  }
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
  if (!['pending', 'approved', 'rejected'].includes(approvalStatus)) {
    throw Object.assign(new Error('Invalid approval status'), { statusCode: 400 });
  }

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

exports.adjustInventory = asyncHandler(async (req, res) => {
  const { productId, variantId, newStock, reason = 'Manual Adjustment' } = req.body;
  const parsedStock = Number(newStock);
  if (!Number.isInteger(parsedStock) || parsedStock < 0) {
    throw Object.assign(new Error('Stock must be a non-negative whole number'), { statusCode: 400 });
  }

  const product = await Product.findById(productId);
  if (!product) throw Object.assign(new Error('Product not found'), { statusCode: 404 });

  const variant = product.variants.id(variantId);
  if (!variant) throw Object.assign(new Error('Variant not found'), { statusCode: 404 });

  const prevStock = variant.stock;
  variant.stock = parsedStock;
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

// Manage Return / Refund Requests + Gateway Refund + Idempotent Auto-Restock
exports.updateReturnStatus = asyncHandler(async (req, res) => {
  const { status, refundReference, adminNote } = req.body;
  const ret = await ReturnRequest.findById(req.params.id).populate('user', 'name email');
  if (!ret) throw Object.assign(new Error('Return request not found'), { statusCode: 404 });

  let finalRefundRef = refundReference !== undefined ? refundReference : ret.refundReference;

  // 1. Trigger automated Razorpay Refund when moved to 'Refunded' (if online & not yet refunded)
  if (status === 'Refunded') {
    const order = await Order.findById(ret.order);
    const paymentId = order?.paymentDetails?.razorpayPaymentId;
    const rzp = getRazorpayInstance();

    if (
      order &&
      order.paymentStatus === 'Paid' &&
      paymentId &&
      rzp &&
      !finalRefundRef
    ) {
      const rzpRefund = await rzp.payments.refund(paymentId, {
        amount: Math.round((ret.refundAmount || order.totalAmount) * 100),
        notes: { rmaNumber: ret.rmaNumber, orderNumber: ret.orderNumber },
      });
      finalRefundRef = rzpRefund.id;
    }

    if (order && order.paymentStatus !== 'Refunded') {
      order.paymentStatus = 'Refunded';
      await order.save();
    }
  }

  // 2. Idempotently cancel Order & restore stock once when Approved/Refunded
  if (['Approved', 'Refunded'].includes(status)) {
    const cancelledOrder = await Order.findOneAndUpdate(
      { _id: ret.order, orderStatus: { $ne: 'Cancelled' } },
      { $set: { orderStatus: 'Cancelled' } },
      { new: true }
    );
    if (cancelledOrder) {
      for (const item of cancelledOrder.items || []) {
        await Product.updateOne(
          { _id: item.product, 'variants.sku': item.sku },
          { $inc: { 'variants.$.stock': item.quantity } }
        ).catch(() => {});
      }
    }
  }

  ret.status = status;
  if (finalRefundRef !== undefined) ret.refundReference = finalRefundRef;
  if (adminNote !== undefined) ret.adminNote = adminNote;
  await ret.save();

  await logAudit({
    req,
    action: 'RETURN_UPDATE',
    entity: 'ReturnRequest',
    entityId: ret.rmaNumber,
    summary: `${ret.rmaNumber} (${ret.orderNumber}) moved to ${status}${finalRefundRef ? ` · Ref: ${finalRefundRef}` : ''}`,
  });

  if (ret.user?.email && ['Approved', 'Refunded', 'Rejected'].includes(status)) {
    sendEmailSafe({
      to: ret.user.email,
      subject: `Return/Refund Update (${ret.rmaNumber}): ${status}`,
      html: `<p>Your ${ret.type} request <strong>${ret.rmaNumber}</strong> for order <strong>${ret.orderNumber}</strong> is now <strong>${status}</strong>.${finalRefundRef ? ` Refund Reference: <strong>${finalRefundRef}</strong>.` : ''}</p>`,
    });
  }

  res.json({ success: true, returnRequest: ret });
});

exports.updateStaffRole = asyncHandler(async (req, res) => {
  const { email, role, staffDepartment } = req.body;
  if (!['customer', 'staff', 'admin'].includes(role)) {
    throw Object.assign(new Error('Invalid role specified'), { statusCode: 400 });
  }

  const target = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('-password');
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
  const allowedKeys = [
    'brandName',
    'legalEntityName',
    'registeredAddress',
    'gstin',
    'cin',
    'supportEmail',
    'supportPhone',
    'grievanceOfficer',
    'grievanceEmail',
    'freeShippingThreshold',
    'flatShippingFee',
    'codEnabled',
    'razorpayEnabled',
    'returnWindowDays',
  ];

  const updates = {};
  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  let config = await StoreConfig.findOne();
  if (!config) {
    config = await StoreConfig.create(updates);
  } else {
    Object.assign(config, updates);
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
  const logs = await LoginActivity.find().sort({ createdAt: -1 }).limit(100).lean();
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