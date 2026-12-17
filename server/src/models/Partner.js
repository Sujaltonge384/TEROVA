// server/src/models/Partner.js
const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    partnerType: {
      type: String,
      enum: ['Material Supplier', 'B2B Client', 'Retail Stockist', 'Certification & Alliance'],
      default: 'Material Supplier',
    },
    logoUrl: { type: String, default: '', trim: true },
    websiteUrl: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    summary: { type: String, required: true, trim: true },
    highlightMetric: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

partnerSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('Partner', partnerSchema);