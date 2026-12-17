// server/src/models/Faq.js
const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Materials & Care',
        'Orders & Shipping',
        'Returns & Warranty',
        'Vendor Marketplace',
        'Sustainability & Ethics',
      ],
      default: 'Materials & Care',
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

faqSchema.index({ isActive: 1, category: 1, displayOrder: 1 });

module.exports = mongoose.model('Faq', faqSchema);