// server/src/models/ReturnRequest.js
const mongoose = require('mongoose');

const returnRequestSchema = new mongoose.Schema(
  {
    rmaNumber: { type: String, required: true, unique: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    orderNumber: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['Return', 'Cancellation', 'Exchange'], default: 'Return' },
    reason: { type: String, required: true, trim: true },
    refundAmount: { type: Number, default: 0 },
    refundReference: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Requested', 'Approved', 'Picked Up', 'Inspected', 'Refunded', 'Rejected'],
      default: 'Requested',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReturnRequest', returnRequestSchema);