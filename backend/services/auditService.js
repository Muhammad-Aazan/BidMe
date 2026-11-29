import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../config/logger.js';

export const logAuditEvent = async ({
  userId = null,
  action,
  resource,
  resourceId = null,
  details = {},
  req = null
}) => {
  if (process.env.NODE_ENV === 'test') {
    return;
  }
  try {
    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || '';
    const userAgent = req?.headers?.['user-agent'] || '';

    await AuditLog.create({
      user: userId,
      action,
      resource,
      resourceId,
      details,
      ipAddress: String(ipAddress),
      userAgent: String(userAgent)
    });
  } catch (error) {
    logger.error(`Failed to record audit log: ${error.message}`);
  }
};
