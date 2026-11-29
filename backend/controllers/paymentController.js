import { PaymentService } from '../services/paymentService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/apiResponse.js';
import { logAuditEvent } from '../services/auditService.js';

export const createCheckoutSession = catchAsync(async (req, res) => {
  const { auctionId, returnUrl } = req.body;
  const session = await PaymentService.createCheckoutSession({
    auctionId,
    buyerId: req.user._id,
    returnUrl
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'CREATE_CHECKOUT_SESSION',
    resource: 'Payment',
    resourceId: session.sessionId,
    req
  });

  return sendCreated(res, 'Checkout session created', session);
});

export const verifyPayment = catchAsync(async (req, res) => {
  const { paymentReference } = req.body;
  const result = await PaymentService.verifyAndFinalizePayment(paymentReference);

  await logAuditEvent({
    userId: req.user._id,
    action: 'VERIFY_PAYMENT',
    resource: 'Transaction',
    resourceId: result.transaction?._id?.toString(),
    req
  });

  return sendSuccess(res, 'Payment verified successfully', result);
});

export const handleWebhook = catchAsync(async (req, res) => {
  const signature = req.headers['stripe-signature'] || req.headers['x-mock-signature'];
  const providerName = req.query.provider || 'mock';

  const result = await PaymentService.handleWebhook(req.body, signature, providerName);
  return res.status(200).json(result);
});

export const getTransactions = catchAsync(async (req, res) => {
  const { transactions, total, page, limit } = await PaymentService.getUserTransactions(
    req.user._id,
    req.user.role,
    req.query
  );

  return sendPaginated(res, 'Transactions retrieved', transactions, page, limit, total);
});

export const processRefund = catchAsync(async (req, res) => {
  const { transactionId, reason } = req.body;
  const transaction = await PaymentService.processRefund(transactionId, reason);

  await logAuditEvent({
    userId: req.user._id,
    action: 'PROCESS_REFUND',
    resource: 'Transaction',
    resourceId: transactionId,
    details: { reason },
    req
  });

  return sendSuccess(res, 'Refund processed successfully', transaction);
});
