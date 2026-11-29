import path from 'path';
import { DeliveryService } from '../services/deliveryService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { logAuditEvent } from '../services/auditService.js';

export const getDelivery = catchAsync(async (req, res) => {
  const delivery = await DeliveryService.getDelivery(
    req.params.id,
    req.user._id,
    req.user.role
  );
  return sendSuccess(res, 'Delivery retrieved', delivery);
});

export const fulfillDelivery = catchAsync(async (req, res) => {
  const files = req.files || [];
  let downloadLinks = [];
  let credentials = [];

  if (req.body.downloadLinks) {
    downloadLinks = typeof req.body.downloadLinks === 'string'
      ? JSON.parse(req.body.downloadLinks)
      : req.body.downloadLinks;
  }

  if (req.body.credentials) {
    credentials = typeof req.body.credentials === 'string'
      ? JSON.parse(req.body.credentials)
      : req.body.credentials;
  }

  const delivery = await DeliveryService.fulfillDelivery(req.params.id, req.user._id, {
    files,
    downloadLinks,
    credentials,
    notes: req.body.notes
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'FULFILL_DELIVERY',
    resource: 'Delivery',
    resourceId: req.params.id,
    req
  });

  return sendSuccess(res, 'Delivery fulfilled successfully', delivery);
});

export const generateDownloadToken = catchAsync(async (req, res) => {
  const { deliveryId, fileId } = req.params;
  const result = await DeliveryService.generateDownloadToken(
    deliveryId,
    fileId,
    req.user._id,
    req.user.role
  );
  return sendSuccess(res, 'Download token generated', result);
});

export const downloadFile = catchAsync(async (req, res) => {
  const { token } = req.params;
  const ipAddress = req.ip || req.headers['x-forwarded-for'] || '';

  const fileInfo = await DeliveryService.getFileStreamByToken(token, ipAddress);

  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileInfo.fileName)}"`);
  res.setHeader('Content-Type', fileInfo.mimeType || 'application/octet-stream');

  return res.sendFile(path.resolve(fileInfo.filePath));
});

export const confirmDelivery = catchAsync(async (req, res) => {
  const delivery = await DeliveryService.confirmDelivery(
    req.params.id,
    req.user._id,
    req.body.feedback
  );

  await logAuditEvent({
    userId: req.user._id,
    action: 'CONFIRM_DELIVERY',
    resource: 'Delivery',
    resourceId: req.params.id,
    req
  });

  return sendSuccess(res, 'Delivery confirmed successfully', delivery);
});

export const deleteDeliveryFile = catchAsync(async (req, res) => {
  const { deliveryId, fileId } = req.params;
  const result = await DeliveryService.deleteDeliveryFile(
    deliveryId,
    fileId,
    req.user._id,
    req.user.role
  );

  await logAuditEvent({
    userId: req.user._id,
    action: 'DELETE_DELIVERY_FILE',
    resource: 'Delivery',
    resourceId: deliveryId,
    details: { fileId },
    req
  });

  return sendSuccess(res, result.message);
});

export const getDownloadHistory = catchAsync(async (req, res) => {
  const history = await DeliveryService.getDownloadHistory(
    req.params.id,
    req.user._id,
    req.user.role
  );
  return sendSuccess(res, 'Download history retrieved', history);
});
