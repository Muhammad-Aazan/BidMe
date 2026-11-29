import express from 'express';
import {
  createCheckoutSession,
  verifyPayment,
  handleWebhook,
  getTransactions,
  processRefund
} from '../controllers/paymentController.js';
import { protect, authorizeRoles, verifyEmail } from '../middleware/auth.js';

const router = express.Router();

// Webhook endpoint (public with signature validation)
router.post('/webhook', handleWebhook);

// Protected payment endpoints
router.use(protect);

router.post('/create-checkout-session', verifyEmail, createCheckoutSession);
router.post('/verify', verifyPayment);
router.get('/transactions', getTransactions);

// Admin-only refund processing
router.post('/refund', authorizeRoles('admin'), processRefund);

export default router;
