import express from 'express';
import { openDispute, getDisputes, resolveDispute } from '../controllers/disputeController.js';
import { protect, authorizeRoles, verifyEmail } from '../middleware/auth.js';
import { uploadMedia } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getDisputes);
router.post('/', verifyEmail, uploadMedia.array('evidence', 5), openDispute);

// Admin-only resolution
router.patch('/:id/resolve', authorizeRoles('admin'), resolveDispute);

export default router;
