import { Watchlist } from '../models/Watchlist.js';
import { Auction } from '../models/Auction.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';

export const addToWatchlist = catchAsync(async (req, res) => {
  const { auctionId } = req.body;
  const auction = await Auction.findById(auctionId);
  if (!auction) {
    throw ApiError.notFound('Auction not found');
  }

  const existing = await Watchlist.findOne({ user: req.user._id, auction: auctionId });
  if (existing) {
    return sendSuccess(res, 'Auction is already on your watchlist', existing);
  }

  const item = await Watchlist.create({ user: req.user._id, auction: auctionId });
  return sendCreated(res, 'Added to watchlist', item);
});

export const removeFromWatchlist = catchAsync(async (req, res) => {
  const { auctionId } = req.params;
  await Watchlist.findOneAndDelete({ user: req.user._id, auction: auctionId });
  return sendSuccess(res, 'Removed from watchlist');
});

export const getMyWatchlist = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '12', 10);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Watchlist.find({ user: req.user._id })
      .populate({
        path: 'auction',
        populate: [
          { path: 'seller', select: 'name username avatar' },
          { path: 'category', select: 'name slug' }
        ]
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Watchlist.countDocuments({ user: req.user._id })
  ]);

  return sendPaginated(res, 'Watchlist retrieved', items, page, limit, total);
});

export const checkWatchlistStatus = catchAsync(async (req, res) => {
  const { auctionId } = req.params;
  const isWatched = await Watchlist.exists({ user: req.user._id, auction: auctionId });
  return sendSuccess(res, 'Watchlist status', { isWatched: !!isWatched });
});
