// server/src/controllers/productController.js
const mongoose = require('mongoose');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { logAudit } = require('../utils/audit');

const escapeRegex = (str = '') =>
  String(str).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pick = (obj = {}, keys = []) => {
  const out = {};
  for (const k of keys) {
    if (obj[k] !== undefined) out[k] = obj[k];
  }
  return out;
};

const PRODUCT_FIELDS = [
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
  'featuredInShowcase',
  'displayOrder',
  'isActive',
  'approvalStatus',
];

exports.getProducts = asyncHandler(async (req, res) => {
  const { category, showcase, search, material, vendor } = req.query;
  const filter = {
    isActive: true,
    approvalStatus: { $nin: ['rejected', 'pending'] },
  };

  if (category && category !== 'all') filter.category = String(category);
  if (material && material !== 'all') {
    filter.material = { $regex: escapeRegex(material), $options: 'i' };
  }
  if (vendor && vendor !== 'all') {
    filter.vendorName = String(vendor);
  }
  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: regex },
      { material: regex },
      { categoryLabel: regex },
      { tagline: regex },
    ];
  }

  if (showcase === 'true') {
    filter.featuredInShowcase = true;
  }

  let products = await Product.find(filter)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  if (showcase === 'true' && products.length < 2) {
    products = await Product.find({
      isActive: true,
      approvalStatus: { $nin: ['rejected', 'pending'] },
    })
      .sort({ displayOrder: 1, createdAt: -1 })
      .limit(5)
      .lean();
  }

  res.json({ success: true, count: products.length, products });
});

exports.getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    slug: String(req.params.slug || '').toLowerCase(),
    isActive: true,
    approvalStatus: { $nin: ['rejected', 'pending'] },
  }).lean();

  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }

  const similar = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
    approvalStatus: { $nin: ['rejected', 'pending'] },
  })
    .limit(3)
    .lean();

  res.json({ success: true, product, similar });
});

// Admin: Create Product
exports.createProduct = asyncHandler(async (req, res) => {
  const payload = pick(req.body, PRODUCT_FIELDS);
  const product = await Product.create(payload);

  await logAudit({
    req,
    action: 'PRODUCT_CREATE',
    entity: 'Product',
    entityId: product._id,
    summary: `Created product "${product.name}" (₹${product.price})`,
  });

  res.status(201).json({ success: true, product });
});

// Admin: Update Product
exports.updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid product ID'), { statusCode: 400 });
  }

  const payload = pick(req.body, PRODUCT_FIELDS);
  const product = await Product.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }

  await logAudit({
    req,
    action: 'PRODUCT_UPDATE',
    entity: 'Product',
    entityId: product._id,
    summary: `Updated product "${product.name}"`,
  });

  res.json({ success: true, product });
});

// Admin: Delete Product
exports.deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid product ID'), { statusCode: 400 });
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }

  await logAudit({
    req,
    action: 'PRODUCT_DELETE',
    entity: 'Product',
    entityId: req.params.id,
    summary: `Deleted product "${product.name}"`,
  });

  res.json({ success: true, message: 'Product removed' });
});