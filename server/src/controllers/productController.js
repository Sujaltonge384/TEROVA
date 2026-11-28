// server/src/controllers/productController.js
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

// Inside server/src/controllers/productController.js
exports.getProducts = asyncHandler(async (req, res) => {
  const { category, showcase, search, material, vendor } = req.query;
  const filter = {
    isActive: true,
    approvalStatus: { $ne: 'rejected' }, // Include approved and legacy products
  };

  if (category && category !== 'all') filter.category = category;
  if (material && material !== 'all') {
    filter.material = { $regex: material, $options: 'i' };
  }
  if (vendor && vendor !== 'all') {
    filter.vendorName = vendor;
  }
  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  if (showcase === 'true') {
    filter.featuredInShowcase = true;
  }

  let products = await Product.find(filter).sort({ displayOrder: 1, createdAt: -1 });

  // SAFETY NET: If showcase was requested but fewer than 2 products have featuredInShowcase=true,
  // fetch the top 5 flagship active products so the animation ALWAYS has all products!
  if (showcase === 'true' && products.length < 2) {
    products = await Product.find({
      isActive: true,
      approvalStatus: { $ne: 'rejected' },
    })
      .sort({ displayOrder: 1, createdAt: -1 })
      .limit(5);
  }

  res.json({ success: true, count: products.length, products });
});

exports.getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true });
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }
  const similar = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(3);

  res.json({ success: true, product, similar });
});

// Admin: Create Product
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
});

// Admin: Update Product
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }
  res.json({ success: true, product });
});

// Admin: Delete Product
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }
  res.json({ success: true, message: 'Product removed' });
});