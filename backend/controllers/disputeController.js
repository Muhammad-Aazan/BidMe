import { DisputeService } from '../services/disputeService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/apiResponse.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import { logAuditEvent } from '../services/auditService.js';

export const openDispute = catchAsync(async (req, res) => {
  const { transactionId, reason, description } = req.body;
  const evidence = [];

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const upload = await uploadBufferToCloudinary(file.buffer, 'bidme/disputes');
      evidence.push({
        url: upload.url,
        name: file.originalname
      });
    }
  }

  const dispute = await DisputeService.openDispute(req.user._id, {
    transactionId,
    reason,
    description,
    evidence
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'OPEN_DISPUTE',
    resource: 'Dispute',
    resourceId: dispute._id.toString(),
    req
  });

  return sendCreated(res, 'Dispute filed successfully', dispute);
});

export const getDisputes = catchAsync(async (req, res) => {
  const { disputes, total, page, limit } = await DisputeService.getDisputes(
    req.user._id,
    req.user.role,
    req.query
  );

  return sendPaginated(res, 'Disputes retrieved', disputes, page, limit, total);
});

export const resolveDispute = catchAsync(async (req, res) => {
  const { status, adminResponse, refundBuyer } = req.body;
  const dispute = await DisputeService.resolveDispute(req.params.id, req.user._id, {
    status,
    adminResponse,
    refundBuyer
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'RESOLVE_DISPUTE',
    resource: 'Dispute',
    resourceId: req.params.id,
    details: { status, refundBuyer },
    req
  });

  return sendSuccess(res, 'Dispute resolved successfully', dispute);
});
