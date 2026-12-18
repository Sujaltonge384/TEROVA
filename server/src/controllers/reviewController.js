// server/src/controllers/reviewController.js
const mongoose = require('mongoose');
const ProductReview = require('../models/ProductReview');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const { logAudit } = require('../utils/audit');

const syncProductRatingStats = async (productId) => {
  const agg = await ProductReview.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
        isApproved: true,
      },
    },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = agg[0] || { avgRating: 5, count: 0 };
  await Product.findByIdAndUpdate(productId, {
    rating: Math.round(stats.avgRating * 10) / 10,
    reviewCount: stats.count,
  });
};

exports.getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw Object.assign(new Error('Invalid product ID'), { statusCode: 400 });
  }

  const reviews = await ProductReview.find({ product: productId, isApproved: true })
    .sort({ verifiedPurchase: -1, createdAt: -1 })
    .lean();

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / totalReviews) * 10) / 10
      : 0;

  res.json({ success: true, totalReviews, averageRating, reviews });
});

exports.submitProductReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw Object.assign(new Error('Invalid product ID'), { statusCode: 400 });
  }

  const rating = Number(req.body.rating);
  const title = String(req.body.title || '').trim().slice(0, 120);
  const comment = String(req.body.comment || '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw Object.assign(new Error('Rating must be a whole number from 1 to 5'), { statusCode: 400 });
  }
  if (comment.length < 5) {
    throw Object.assign(new Error('Review comment must be at least 5 characters'), {
      statusCode: 400,
    });
  }

  const productExists = await Product.exists({ _id: productId });
  if (!productExists) {
    throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  }

  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': productId,
    orderStatus: { $ne: 'Cancelled' },
  });

  const review = await ProductReview.findOneAndUpdate(
    { product: productId, user: req.user._id },
    {
      authorName: req.user.name,
      rating,
      title,
      comment,
      verifiedPurchase: Boolean(hasPurchased),
      isApproved: true,
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await syncProductRatingStats(productId);

  res.status(201).json({ success: true, review });
});

exports.getAdminReviews = asyncHandler(async (req, res) => {
  const reviews = await ProductReview.find()
    .populate('product', 'name slug')
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  res.json({ success: true, reviews });
});

exports.moderateReview = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid review ID'), { statusCode: 400 });
  }

  const review = await ProductReview.findByIdAndUpdate(
    req.params.id,
    { isApproved: Boolean(req.body.isApproved) },
    { new: true }
  );
  if (!review) throw Object.assign(new Error('Review not found'), { statusCode: 404 });

  await syncProductRatingStats(review.product);

  await logAudit({
    req,
    action: 'REVIEW_MODERATION',
    entity: 'ProductReview',
    entityId: review._id,
    summary: `Review by ${review.authorName} set isApproved=${review.isApproved}`,
  });

  res.json({ success: true, review });
});