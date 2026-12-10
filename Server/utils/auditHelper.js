import AuditLog from '../models/AuditLog.js';

export const logAudit = async ({ req, action, targetType, targetId = '', details = '' }) => {
  try {
    await AuditLog.create({
      actor: req?.user?._id || null,
      actorName: req?.user?.name || 'System',
      actorRole: req?.user?.role || 'system',
      action,
      targetType,
      targetId: String(targetId || ''),
      details,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('Audit log write error:', err.message);
    }
  }
};

export default logAudit;
