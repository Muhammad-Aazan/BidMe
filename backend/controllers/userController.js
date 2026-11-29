/**
 * @module userController
 * Public user profile endpoints — no authentication required for read access.
 */

import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Review } from '../models/Review.js';
import { catchAsync } from '../utils/catchAsync.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

// ─── GET /api/v1/users/:identifier ──────────────────────────────────────────
// Public endpoint. :identifier can be a MongoDB ObjectId OR a username.
export const getPublicUserProfile = catchAsync(async (req, res) => {
  const { identifier } = req.params;

  // Try ObjectId first; fall back to username lookup
  const isObjectId = /^[a-f\d]{24}$/i.test(identifier);
  const query = isObjectId ? { _id: identifier } : { username: identifier };

  const user = await User.findOne(query)
    .select(
      'name username avatar bio country role sellerProfile rating totalSales createdAt isVerified'
    )
    .lean();

  if (!user) throw new ApiError(404, 'User not found');
  if (user.isSuspended) throw new ApiError(403, 'This account has been suspended');

  // Fetch recent active/sold auctions by this user (public)
  const recentAuctions = await Auction.find({
    seller: user._id,
    status: { $in: ['active', 'sold', 'ended'] },
  })
    .select('title slug images currentHighestBid status endTime category createdAt')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  // Fetch recent reviews about this user
  const reviews = await Review.find({ reviewedUser: user._id })
    .populate('reviewer', 'name username avatar')
    .select('rating comment createdAt')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  return sendSuccess(res, 'User profile retrieved', {
    user,
    recentAuctions,
    reviews,
  });
});

// ─── GET /api/v1/users ──────────────────────────────────────────────────────
// Public directory — returns verified, non-suspended sellers only.
export const listPublicUsers = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const filter = {
    isVerified: true,
    isSuspended: false,
    role: { $in: ['seller', 'admin'] }, // only show sellers in public directory
  };

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { username: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name username avatar bio country rating totalSales createdAt')
      .sort({ rating: -1, totalSales: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, 'Users retrieved', {
    users,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});
