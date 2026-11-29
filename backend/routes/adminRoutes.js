import express from 'express';
import {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getPendingAuctions,
  approveAuction,
  rejectAuction,
  toggleFeatured,
  removeAuction,
  getReportedProducts,
  updateReportedProduct,
  getAllTransactions,
  updatePayoutStatus,
  getRevenueAnalytics,
  generatePlatformReport,
  updatePlatformCommission,
  getAuditLogs
} from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Strict Admin-only access
router.use(protect, authorizeRoles('admin'));

router.get('/dashboard-stats', getDashboardStats);
router.get('/revenue-analytics', getRevenueAnalytics);
router.get('/reports/generate', generatePlatformReport);

// Users
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);

// Auctions moderation
router.get('/auctions/pending', getPendingAuctions);
router.patch('/auctions/:id/approve', approveAuction);
router.patch('/auctions/:id/reject', rejectAuction);
router.patch('/auctions/:id/toggle-featured', toggleFeatured);
router.delete('/auctions/:id', removeAuction);

// Reported products
router.get('/reports', getReportedProducts);
router.patch('/reports/:id', updateReportedProduct);

// Transactions & payouts
router.get('/transactions', getAllTransactions);
router.patch('/transactions/:id/payout', updatePayoutStatus);

// Settings & Audit logs
router.patch('/settings/commission', updatePlatformCommission);
router.get('/audit-logs', getAuditLogs);

export default router;
