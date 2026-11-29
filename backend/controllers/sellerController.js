import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Transaction } from '../models/Transaction.js';
import { Delivery } from '../models/Delivery.js';
import { Bid } from '../models/Bid.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';

export const getSellerProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);

  const [activeCount, soldCount, totalEarningsResult, pendingDeliveries] = await Promise.all([
    Auction.countDocuments({ seller: req.user._id, status: 'active' }),
    Auction.countDocuments({ seller: req.user._id, status: 'sold' }),
    Transaction.aggregate([
      { $match: { seller: req.user._id, paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$sellerAmount' } } }
    ]),
    Delivery.countDocuments({ seller: req.user._id, deliveryStatus: 'pending' })
  ]);

  return sendSuccess(res, 'Seller profile retrieved', {
    user,
    stats: {
      activeListings: activeCount,
      completedSales: soldCount,
      totalEarnings: totalEarningsResult[0]?.total || 0,
      pendingDeliveries,
      rating: user.rating
    }
  });
});

export const updateSellerProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.sellerProfile = {
    ...user.sellerProfile.toObject(),
    ...req.body
  };
  await user.save();
  return sendSuccess(res, 'Seller profile updated successfully', user.sellerProfile);
});

export const becomeSeller = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user.role === 'buyer') {
    user.role = 'seller';
  }
  if (req.body && Object.keys(req.body).length > 0) {
    user.sellerProfile = {
      ...(user.sellerProfile?.toObject ? user.sellerProfile.toObject() : user.sellerProfile),
      ...req.body
    };
  }
  await user.save();
  return sendSuccess(res, 'Seller capabilities activated successfully', {
    role: user.role,
    sellerProfile: user.sellerProfile
  });
});

export const getSellerTransactions = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find({ seller: req.user._id })
      .populate('buyer', 'name username email')
      .populate('auction', 'title slug softwareType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments({ seller: req.user._id })
  ]);

  return sendPaginated(res, 'Seller transactions retrieved', transactions, page, limit, total);
});

export const getSellerListings = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const filter = { seller: req.user._id };
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [auctions, total] = await Promise.all([
    Auction.find(filter)
      .populate('category', 'name slug')
      .populate('winner', 'name username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Auction.countDocuments(filter)
  ]);

  return sendPaginated(res, 'Seller listings retrieved', auctions, page, limit, total);
});

export const getSellerActiveAuctions = catchAsync(async (req, res) => {
  const auctions = await Auction.find({ seller: req.user._id, status: 'active' })
    .populate('category', 'name slug')
    .sort({ endTime: 1 });
  return sendSuccess(res, 'Active auctions retrieved', auctions);
});

export const getCompletedSales = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const [sales, total] = await Promise.all([
    Transaction.find({ seller: req.user._id, paymentStatus: 'completed' })
      .populate('buyer', 'name username email avatar')
      .populate('auction', 'title slug softwareType sellingModel deliveryType')
      .sort({ paidAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments({ seller: req.user._id, paymentStatus: 'completed' })
  ]);

  return sendPaginated(res, 'Completed sales retrieved', sales, page, limit, total);
});

export const getEarningsAnalytics = catchAsync(async (req, res) => {
  const earnings = await Transaction.aggregate([
    { $match: { seller: req.user._id, paymentStatus: 'completed' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } },
        totalRevenue: { $sum: '$sellerAmount' },
        salesCount: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const totalAllTime = earnings.reduce((acc, curr) => acc + curr.totalRevenue, 0);

  return sendSuccess(res, 'Earnings analytics retrieved', {
    totalEarnings: totalAllTime,
    monthlyBreakdown: earnings
  });
});

export const getBiddingAnalytics = catchAsync(async (req, res) => {
  // Get seller's auctions
  const sellerAuctions = await Auction.find({ seller: req.user._id }).select('_id title viewsCount totalBids currentHighestBid status');
  const auctionIds = sellerAuctions.map((a) => a._id);

  const totalBidsReceived = await Bid.countDocuments({ auction: { $in: auctionIds } });
  const totalViews = sellerAuctions.reduce((acc, a) => acc + (a.viewsCount || 0), 0);

  return sendSuccess(res, 'Bidding analytics retrieved', {
    totalListings: sellerAuctions.length,
    totalViews,
    totalBidsReceived,
    topListings: sellerAuctions.sort((a, b) => b.totalBids - a.totalBids).slice(0, 5)
  });
});

export const getSellerDeliveries = catchAsync(async (req, res) => {
  const deliveries = await Delivery.find({ seller: req.user._id })
    .populate('auction', 'title slug softwareType')
    .populate('buyer', 'name username email')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 'Deliveries retrieved', deliveries);
});
