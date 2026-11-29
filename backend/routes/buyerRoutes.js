import express from 'express';
import {
  getBuyerProfile,
  getActiveBids,
  getWonAuctions,
  getPurchaseHistory
} from '../controllers/buyerController.js';
import { updateMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { uploadMedia } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/authValidator.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getBuyerProfile);
router.patch('/profile', uploadMedia.single('avatar'), validateRequest(updateProfileSchema), updateMe);
router.get('/bids', getActiveBids);
router.get('/won-auctions', getWonAuctions);
router.get('/purchases', getPurchaseHistory);

export default router;
