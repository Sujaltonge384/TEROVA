// server/src/utils/audit.js
const AuditLog = require('../models/AuditLog');

exports.logAudit = async ({ req, action, entity, entityId = '', summary }) => {
  try {
    await AuditLog.create({
      actorId: req.user?._id,
      actorName: req.user?.name || 'System',
      actorRole: req.user?.role || 'system',
      action,
      entity,
      entityId: String(entityId),
      summary,
    });
  } catch (err) {
    console.error('Audit log skipped:', err.message);
  }
};