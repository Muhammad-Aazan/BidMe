import express from 'express';
import {
  addToWatchlist,
  removeFromWatchlist,
  getMyWatchlist,
  checkWatchlistStatus
} from '../controllers/watchlistController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyWatchlist);
router.post('/', addToWatchlist);
router.get('/check/:auctionId', checkWatchlistStatus);
router.delete('/:auctionId', removeFromWatchlist);

export default router;
