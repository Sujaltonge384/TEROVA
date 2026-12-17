// server/src/models/Testimonial.js
const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerLocation: { type: String, default: '', trim: true },
    customerTitle: { type: String, default: 'Verified Collector', trim: true },
    productName: { type: String, default: '', trim: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true, trim: true },
    avatarUrl: { type: String, default: '', trim: true },
    verifiedPurchase: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

testimonialSchema.index({ isActive: 1, featured: -1, displayOrder: 1 });

module.exports = mongoose.model('Testimonial', testimonialSchema);