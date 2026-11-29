import express from 'express';
import { createReview, getUserReviews } from '../controllers/reviewController.js';
import { protect, verifyEmail } from '../middleware/auth.js';

const router = express.Router();

router.get('/user/:userId', getUserReviews);

// Protected routes
router.use(protect);
router.post('/', verifyEmail, createReview);

export default router;
