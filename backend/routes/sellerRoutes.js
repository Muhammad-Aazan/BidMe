import express from 'express';
import {
  getSellerProfile,
  updateSellerProfile,
  becomeSeller,
  getSellerListings,
  getSellerActiveAuctions,
  getCompletedSales,
  getEarningsAnalytics,
  getBiddingAnalytics,
  getSellerTransactions,
  getSellerDeliveries
} from '../controllers/sellerController.js';
import { protect, verifyEmail, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/become-seller', verifyEmail, becomeSeller);

router.use(authorizeRoles('seller'));

router.get('/profile', getSellerProfile);
router.patch('/profile', verifyEmail, updateSellerProfile);
router.get('/listings', getSellerListings);
router.get('/active-auctions', getSellerActiveAuctions);
router.get('/sales', getCompletedSales);
router.get('/earnings', getEarningsAnalytics);
router.get('/analytics', getBiddingAnalytics);
router.get('/transactions', getSellerTransactions);
router.get('/deliveries', getSellerDeliveries);

export default router;
