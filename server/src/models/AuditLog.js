// server/src/models/AuditLog.js
const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true },   // e.g. "STOCK_ADJUST", "VENDOR_APPROVE"
    entity: { type: String, required: true },   // e.g. "Product", "Order", "User"
    entityId: { type: String, default: '' },
    summary: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);