import express from 'express';
import {
  createAuction,
  updateAuction,
  deleteAuction,
  submitForApproval,
  getAllAuctions,
  getAuction,
  getActiveAuctions,
  getFeaturedAuctions,
  getEndingSoonAuctions,
  getUpcomingAuctions,
  getMySellerAuctions,
  getPublicSellerAuctions,
  removeAuctionImage,
  reportAuction
} from '../controllers/auctionController.js';
import { protect, authorizeRoles, verifyEmail } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { uploadMedia } from '../middleware/upload.js';
import { createAuctionSchema, updateAuctionSchema } from '../validators/auctionValidator.js';

const router = express.Router();

// Public routes
router.get('/', getAllAuctions);
router.get('/active', getActiveAuctions);
router.get('/featured', getFeaturedAuctions);
router.get('/ending-soon', getEndingSoonAuctions);
router.get('/upcoming', getUpcomingAuctions);
// Protected route for logged-in seller's own auctions (MUST come before /seller/:sellerId)
router.get('/seller/my-auctions', protect, getMySellerAuctions);

// Public: view any seller's auctions by their ID
router.get('/seller/:sellerId', getPublicSellerAuctions);

router.get('/:idOrSlug', getAuction);

router.use(protect);

// Create listing (verified and authorized seller/admin required)
router.post(
  '/',
  verifyEmail,
  authorizeRoles('seller'),
  uploadMedia.fields([
    { name: 'images', maxCount: 10 },
    { name: 'demoVideo', maxCount: 1 }
  ]),
  validateRequest(createAuctionSchema),
  createAuction
);

router.put(
  '/:id',
  authorizeRoles('seller'),
  uploadMedia.fields([
    { name: 'images', maxCount: 10 },
    { name: 'demoVideo', maxCount: 1 }
  ]),
  validateRequest(updateAuctionSchema),
  updateAuction
);

router.delete('/:id', authorizeRoles('seller'), deleteAuction);
router.delete('/:id/images/:imageId', authorizeRoles('seller'), removeAuctionImage);
router.post('/:id/submit-approval', authorizeRoles('seller'), submitForApproval);
router.post('/:id/report', verifyEmail, reportAuction);

export default router;
