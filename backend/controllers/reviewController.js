import { ReviewService } from '../services/reviewService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/apiResponse.js';

export const createReview = catchAsync(async (req, res) => {
  const { auctionId, rating, comment } = req.body;
  const review = await ReviewService.createReview(req.user._id, {
    auctionId,
    rating,
    comment
  });
  return sendCreated(res, 'Review submitted successfully', review);
});

export const getUserReviews = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);

  const { reviews, total } = await ReviewService.getUserReviews(req.params.userId, page, limit);

  return sendPaginated(res, 'User reviews retrieved', reviews, page, limit, total);
});
