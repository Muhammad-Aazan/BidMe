import express from 'express';
import { placeBid, getAuctionBids } from '../controllers/bidController.js';
import { protect, verifyEmail } from '../middleware/auth.js';
import { bidLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import { placeBidSchema } from '../validators/bidValidator.js';

const router = express.Router();

router.get('/auction/:auctionId', getAuctionBids);

// Place bid requires authentication, email verification, and rate limiting
router.post('/', protect, verifyEmail, bidLimiter, validateRequest(placeBidSchema), placeBid);

export default router;
