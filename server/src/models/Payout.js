// server/src/models/Payout.js
const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    storeName: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    utrNumber: { type: String, required: true, trim: true },
    note: { type: String, default: '', trim: true },
    status: { type: String, enum: ['Paid', 'Reversed'], default: 'Paid' },
    paidAt: { type: Date, default: Date.now },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

payoutSchema.index({ vendor: 1, paidAt: -1 });

module.exports = mongoose.model('Payout', payoutSchema);