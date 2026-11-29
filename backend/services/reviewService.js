import { Review } from '../models/Review.js';
import { Auction } from '../models/Auction.js';
import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../utils/apiError.js';
import { createNotification } from './notificationService.js';

export class ReviewService {
  /**
   * Leave a review after completed auction/transaction
   */
  static async createReview(reviewerId, { auctionId, rating, comment }) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    if (!['sold', 'ended'].includes(auction.status)) {
      throw ApiError.badRequest('Can only review completed auctions');
    }

    // Determine reviewed user: if reviewer is winner, reviewed is seller; if reviewer is seller, reviewed is winner
    let reviewedUserId;
    if (auction.winner?.toString() === reviewerId.toString()) {
      reviewedUserId = auction.seller;
    } else if (auction.seller?.toString() === reviewerId.toString()) {
      reviewedUserId = auction.winner;
    } else {
      throw ApiError.forbidden('Only the winning buyer or seller of this auction can leave a review');
    }

    // Check if already reviewed
    const existing = await Review.findOne({ reviewer: reviewerId, auction: auctionId });
    if (existing) {
      throw ApiError.conflict('You have already reviewed this transaction');
    }

    const review = await Review.create({
      reviewer: reviewerId,
      reviewedUser: reviewedUserId,
      auction: auctionId,
      rating: Number(rating),
      comment
    });

    // Recalculate average rating for reviewed user
    const stats = await Review.aggregate([
      { $match: { reviewedUser: reviewedUserId } },
      {
        $group: {
          _id: '$reviewedUser',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 }
        }
      }
    ]);

    if (stats.length > 0) {
      await User.findByIdAndUpdate(reviewedUserId, {
        rating: {
          average: Math.round(stats[0].avgRating * 10) / 10,
          count: stats[0].count
        }
      });
    }

    // Notify reviewed user
    await createNotification({
      userId: reviewedUserId,
      title: 'New Review Received',
      message: `You received a ${rating}-star review for "${auction.title}".`,
      type: 'system',
      relatedAuction: auctionId
    });

    return await Review.findById(review._id).populate('reviewer', 'name username avatar');
  }

  /**
   * Get reviews for a user
   */
  static async getUserReviews(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find({ reviewedUser: userId })
        .populate('reviewer', 'name username avatar')
        .populate('auction', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments({ reviewedUser: userId })
    ]);

    return { reviews, total, page, limit };
  }
}
