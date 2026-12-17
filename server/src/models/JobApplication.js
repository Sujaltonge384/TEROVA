// server/src/models/JobApplication.js
const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema(
  {
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true },
    jobTitle: { type: String, required: true, trim: true },
    applicantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    linkedinUrl: { type: String, default: '', trim: true },
    portfolioUrl: { type: String, default: '', trim: true },
    resumeUrl: { type: String, required: true, trim: true },
    yearsOfExperience: { type: String, default: '', trim: true },
    coverNote: { type: String, default: '', trim: true, maxlength: 2500 },
    status: {
      type: String,
      enum: ['New', 'Reviewed', 'Shortlisted', 'Interviewing', 'Offer', 'Rejected'],
      default: 'New',
    },
    adminNote: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ career: 1, createdAt: -1 });
jobApplicationSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);