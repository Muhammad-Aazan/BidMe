import { User } from '../models/User.js';
import { Bid } from '../models/Bid.js';
import { Auction } from '../models/Auction.js';
import { Transaction } from '../models/Transaction.js';
import { Watchlist } from '../models/Watchlist.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';

export const getBuyerProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);

  const [activeBidsCount, wonAuctionsCount, watchlistCount, totalSpent] = await Promise.all([
    Bid.distinct('auction', { bidder: req.user._id, status: { $in: ['active', 'winning'] } }),
    Auction.countDocuments({ winner: req.user._id, status: 'sold' }),
    Watchlist.countDocuments({ user: req.user._id }),
    Transaction.aggregate([
      { $match: { buyer: req.user._id, paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  return sendSuccess(res, 'Buyer profile retrieved', {
    user,
    stats: {
      activeBidsCount: activeBidsCount.length,
      wonAuctionsCount,
      watchlistCount,
      totalSpent: totalSpent[0]?.total || 0
    }
  });
});

export const getActiveBids = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  // Find all recent bids by this user on currently active auctions
  const userBids = await Bid.find({ bidder: req.user._id })
    .populate({
      path: 'auction',
      match: { status: 'active' },
      populate: { path: 'seller', select: 'name username avatar' }
    })
    .sort({ timestamp: -1 });

  // Filter out bids on inactive/non-existent auctions and deduplicate by auction
  const activeAuctionMap = new Map();
  userBids.forEach((bid) => {
    if (bid.auction && !activeAuctionMap.has(bid.auction._id.toString())) {
      activeAuctionMap.set(bid.auction._id.toString(), {
        auction: bid.auction,
        myLatestBid: bid.amount,
        myBidStatus: bid.status,
        timestamp: bid.timestamp,
        isWinning: bid.status === 'winning'
      });
    }
  });

  const allActiveBids = Array.from(activeAuctionMap.values());
  const paginatedBids = allActiveBids.slice(skip, skip + limit);

  return sendPaginated(
    res,
    'Active bids retrieved',
    paginatedBids,
    page,
    limit,
    allActiveBids.length
  );
});

export const getWonAuctions = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const [auctions, total] = await Promise.all([
    Auction.find({ winner: req.user._id, status: 'sold' })
      .populate('seller', 'name username avatar email')
      .populate('category', 'name slug')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Auction.countDocuments({ winner: req.user._id, status: 'sold' })
  ]);

  return sendPaginated(res, 'Won auctions retrieved', auctions, page, limit, total);
});

export const getPurchaseHistory = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find({ buyer: req.user._id, paymentStatus: 'completed' })
      .populate('auction', 'title slug softwareType sellingModel deliveryType')
      .populate('seller', 'name username avatar')
      .sort({ paidAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments({ buyer: req.user._id, paymentStatus: 'completed' })
  ]);

  return sendPaginated(res, 'Purchases retrieved', transactions, page, limit, total);
});
