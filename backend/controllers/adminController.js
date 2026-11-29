import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Bid } from '../models/Bid.js';
import { Transaction } from '../models/Transaction.js';
import { Dispute } from '../models/Dispute.js';
import { AuditLog } from '../models/AuditLog.js';
import { Report } from '../models/Report.js';
import { AuctionService } from '../services/auctionService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { logAuditEvent } from '../services/auditService.js';
import { env } from '../config/env.js';

export const getDashboardStats = catchAsync(async (req, res) => {
  const [
    totalUsers,
    totalBuyers,
    totalSellers,
    activeAuctions,
    pendingApprovals,
    totalBids,
    openDisputes,
    financials
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'buyer' }),
    User.countDocuments({ role: 'seller' }),
    Auction.countDocuments({ status: 'active' }),
    Auction.countDocuments({ status: 'pending_approval' }),
    Bid.countDocuments(),
    Dispute.countDocuments({ status: { $in: ['open', 'under_review'] } }),
    Transaction.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: null,
          totalGMV: { $sum: '$amount' },
          totalPlatformRevenue: { $sum: '$platformCommission' },
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  const stats = {
    users: {
      total: totalUsers,
      buyers: totalBuyers,
      sellers: totalSellers
    },
    auctions: {
      active: activeAuctions,
      pendingApproval: pendingApprovals
    },
    bidding: {
      totalBids
    },
    disputes: {
      open: openDisputes
    },
    revenue: {
      grossMerchandiseVolume: financials[0]?.totalGMV || 0,
      platformRevenue: financials[0]?.totalPlatformRevenue || 0,
      totalCompletedTransactions: financials[0]?.count || 0,
      commissionPercent: env.PLATFORM_COMMISSION_PERCENT
    }
  };

  return sendSuccess(res, 'Dashboard statistics retrieved', stats);
});

export const getUsers = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '15', 10);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isVerified !== undefined) filter.isVerified = req.query.isVerified === 'true';
  if (req.query.isSuspended !== undefined) filter.isSuspended = req.query.isSuspended === 'true';

  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { username: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);

  return sendPaginated(res, 'Users retrieved', users, page, limit, total);
});

export const updateUserStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { isSuspended, suspensionReason, role, isVerified } = req.body;

  const user = await User.findById(id);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  if (isSuspended !== undefined) {
    user.isSuspended = isSuspended;
    user.suspensionReason = isSuspended ? suspensionReason || 'Account suspended by administrator' : null;
  }

  if (role) {
    user.role = role;
  }

  if (isVerified !== undefined) {
    user.isVerified = isVerified;
  }

  await user.save();

  await logAuditEvent({
    userId: req.user._id,
    action: 'ADMIN_UPDATE_USER',
    resource: 'User',
    resourceId: id,
    details: { isSuspended, role, isVerified },
    req
  });

  return sendSuccess(res, 'User status updated successfully', user);
});

export const getPendingAuctions = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '15', 10);
  const skip = (page - 1) * limit;

  const [auctions, total] = await Promise.all([
    Auction.find({ status: 'pending_approval' })
      .populate('seller', 'name username email rating')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Auction.countDocuments({ status: 'pending_approval' })
  ]);

  return sendPaginated(res, 'Pending auctions retrieved', auctions, page, limit, total);
});

export const approveAuction = catchAsync(async (req, res) => {
  const auction = await AuctionService.approveAuction(req.params.id, req.user._id);

  await logAuditEvent({
    userId: req.user._id,
    action: 'ADMIN_APPROVE_AUCTION',
    resource: 'Auction',
    resourceId: req.params.id,
    req
  });

  return sendSuccess(res, 'Auction approved successfully', auction);
});

export const rejectAuction = catchAsync(async (req, res) => {
  const { reason } = req.body;
  const auction = await AuctionService.rejectAuction(req.params.id, req.user._id, reason);

  await logAuditEvent({
    userId: req.user._id,
    action: 'ADMIN_REJECT_AUCTION',
    resource: 'Auction',
    resourceId: req.params.id,
    details: { reason },
    req
  });

  return sendSuccess(res, 'Auction rejected with feedback', auction);
});

export const toggleFeatured = catchAsync(async (req, res) => {
  const auction = await AuctionService.toggleFeatured(req.params.id);
  return sendSuccess(res, 'Auction featured status toggled', auction);
});

export const updatePlatformCommission = catchAsync(async (req, res) => {
  const { commissionPercent } = req.body;
  if (commissionPercent === undefined || commissionPercent < 0 || commissionPercent > 50) {
    throw ApiError.badRequest('Commission percent must be between 0 and 50');
  }

  env.PLATFORM_COMMISSION_PERCENT = Number(commissionPercent);

  await logAuditEvent({
    userId: req.user._id,
    action: 'UPDATE_COMMISSION',
    resource: 'Platform',
    details: { newCommission: commissionPercent },
    req
  });

  return sendSuccess(res, 'Platform commission updated', {
    commissionPercent: env.PLATFORM_COMMISSION_PERCENT
  });
});

export const getAuditLogs = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '20', 10);
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    AuditLog.find()
      .populate('user', 'name username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments()
  ]);

  return sendPaginated(res, 'Audit logs retrieved', logs, page, limit, total);
});

export const removeAuction = catchAsync(async (req, res) => {
  const { reason } = req.body || {};
  const auction = await AuctionService.adminRemoveAuction(req.params.id, reason);

  await logAuditEvent({
    userId: req.user._id,
    action: 'ADMIN_REMOVE_AUCTION',
    resource: 'Auction',
    resourceId: req.params.id,
    details: { reason },
    req
  });

  return sendSuccess(res, 'Auction listing removed by admin', auction);
});

export const getReportedProducts = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '15', 10);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reporter', 'name username email')
      .populate('auction', 'title slug status seller')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Report.countDocuments(filter)
  ]);

  return sendPaginated(res, 'Reported products retrieved', reports, page, limit, total);
});

export const updateReportedProduct = catchAsync(async (req, res) => {
  const { status, adminNotes, removeListing } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) {
    throw ApiError.notFound('Report not found');
  }

  if (status) report.status = status;
  if (adminNotes !== undefined) report.adminNotes = adminNotes;
  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();
  await report.save();

  if (removeListing) {
    await AuctionService.adminRemoveAuction(
      report.auction.toString(),
      adminNotes || `Removed due to verified report: ${report.reason}`
    );
  }

  await logAuditEvent({
    userId: req.user._id,
    action: 'ADMIN_REVIEW_REPORT',
    resource: 'Report',
    resourceId: req.params.id,
    details: { status, removeListing },
    req
  });

  return sendSuccess(res, 'Report updated successfully', report);
});

export const getAllTransactions = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '20', 10);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.payoutStatus) filter.payoutStatus = req.query.payoutStatus;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate('buyer', 'name username email')
      .populate('seller', 'name username email')
      .populate('auction', 'title slug softwareType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter)
  ]);

  return sendPaginated(res, 'All platform transactions retrieved', transactions, page, limit, total);
});

export const updatePayoutStatus = catchAsync(async (req, res) => {
  const { payoutStatus } = req.body;
  const allowed = ['pending', 'processing', 'completed', 'failed'];
  if (!allowed.includes(payoutStatus)) {
    throw ApiError.badRequest(`Invalid payoutStatus. Allowed: ${allowed.join(', ')}`);
  }

  const transaction = await Transaction.findById(req.params.id);
  if (!transaction) {
    throw ApiError.notFound('Transaction not found');
  }

  transaction.payoutStatus = payoutStatus;
  await transaction.save();

  await logAuditEvent({
    userId: req.user._id,
    action: 'ADMIN_UPDATE_PAYOUT',
    resource: 'Transaction',
    resourceId: req.params.id,
    details: { payoutStatus },
    req
  });

  return sendSuccess(res, 'Payout status updated', transaction);
});

export const getRevenueAnalytics = catchAsync(async (req, res) => {
  const [monthlyRevenue, statusBreakdown] = await Promise.all([
    Transaction.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } },
          gmv: { $sum: '$amount' },
          platformCommission: { $sum: '$platformCommission' },
          sellerPayouts: { $sum: '$sellerAmount' },
          transactionsCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]),
    Auction.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  return sendSuccess(res, 'Revenue analytics retrieved', {
    monthlyRevenue,
    auctionStatusBreakdown: statusBreakdown,
    currentCommissionPercent: env.PLATFORM_COMMISSION_PERCENT
  });
});

export const generatePlatformReport = catchAsync(async (req, res) => {
  const format = req.query.format || 'json';
  const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(0);
  const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

  const [transactions, newUsers, newAuctions] = await Promise.all([
    Transaction.find({
      paymentStatus: 'completed',
      createdAt: { $gte: startDate, $lte: endDate }
    })
      .populate('buyer', 'username email')
      .populate('seller', 'username email')
      .populate('auction', 'title softwareType'),
    User.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
    Auction.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } })
  ]);

  const totalGMV = transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalCommission = transactions.reduce((sum, t) => sum + t.platformCommission, 0);

  if (format === 'csv') {
    const header = 'TransactionID,Date,Auction,Buyer,Seller,Amount,Commission,SellerAmount,PayoutStatus\n';
    const rows = transactions
      .map(
        (t) =>
          `${t._id},${t.paidAt?.toISOString() || ''},"${(t.auction?.title || '').replace(/"/g, '""')}",${
            t.buyer?.username || ''
          },${t.seller?.username || ''},${t.amount},${t.platformCommission},${t.sellerAmount},${t.payoutStatus}`
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bidme-platform-report.csv"');
    return res.status(200).send(header + rows);
  }

  return sendSuccess(res, 'Platform summary report generated', {
    period: { startDate, endDate },
    summary: {
      newUsers,
      newAuctions,
      completedTransactions: transactions.length,
      totalGMV,
      totalCommission
    },
    transactions
  });
});
