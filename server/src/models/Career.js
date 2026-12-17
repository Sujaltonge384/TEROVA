// server/src/models/Career.js
const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, default: 'Mumbai / Hybrid', trim: true },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time',
    },
    experienceLevel: { type: String, default: '2–5 Years', trim: true },
    salaryRange: { type: String, default: 'Competitive', trim: true },
    summary: { type: String, required: true, trim: true },
    responsibilities: [{ type: String, trim: true }],
    requirements: [{ type: String, trim: true }],
    isOpen: { type: Boolean, default: true },
    applicationCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

careerSchema.index({ isOpen: 1, createdAt: -1 });

module.exports = mongoose.model('Career', careerSchema);