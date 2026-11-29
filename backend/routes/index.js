import express from 'express';
import authRoutes from './authRoutes.js';
import auctionRoutes from './auctionRoutes.js';
import bidRoutes from './bidRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import deliveryRoutes from './deliveryRoutes.js';
import watchlistRoutes from './watchlistRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import messageRoutes from './messageRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import disputeRoutes from './disputeRoutes.js';
import buyerRoutes from './buyerRoutes.js';
import sellerRoutes from './sellerRoutes.js';
import adminRoutes from './adminRoutes.js';
import userRoutes from './userRoutes.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'BidMe Marketplace API',
    timestamp: new Date().toISOString()
  });
});

router.use('/auth', authRoutes);
router.use('/auctions', auctionRoutes);
router.use('/bids', bidRoutes);
router.use('/categories', categoryRoutes);
router.use('/payments', paymentRoutes);
router.use('/deliveries', deliveryRoutes);
router.use('/watchlist', watchlistRoutes);
router.use('/notifications', notificationRoutes);
router.use('/messages', messageRoutes);
router.use('/reviews', reviewRoutes);
router.use('/disputes', disputeRoutes);
router.use('/buyers', buyerRoutes);
router.use('/sellers', sellerRoutes);
router.use('/admin', adminRoutes);
router.use('/users', userRoutes);

export default router;
