// server/src/models/Article.js
const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 450 },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: ['Materials', 'Craftsmanship', 'Sustainability', 'Care Guide', 'Journal', 'Announcements'],
      default: 'Journal',
    },
    coverImage: { type: String, default: '' },
    authorName: { type: String, default: 'TEROVA Editorial', trim: true },
    authorRole: { type: String, default: 'Material Research Atelier', trim: true },
    tags: [{ type: String, trim: true }],
    readTimeMinutes: { type: Number, default: 4, min: 1 },
    featured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

articleSchema.index({ isPublished: 1, publishedAt: -1 });
articleSchema.index({ category: 1, isPublished: 1 });

module.exports = mongoose.model('Article', articleSchema);