import express from 'express';
import {
  getDelivery,
  fulfillDelivery,
  generateDownloadToken,
  downloadFile,
  confirmDelivery,
  deleteDeliveryFile,
  getDownloadHistory
} from '../controllers/deliveryController.js';
import { protect } from '../middleware/auth.js';
import { uploadPrivateSoftware } from '../middleware/upload.js';

const router = express.Router();

// Publicly accessible via signed, expiring download token
router.get('/download/:token', downloadFile);

// Protected routes
router.use(protect);

router.get('/:id', getDelivery);
router.get('/:id/download-history', getDownloadHistory);
router.post('/:id/fulfill', uploadPrivateSoftware.array('files', 10), fulfillDelivery);
router.get('/:deliveryId/files/:fileId/token', generateDownloadToken);
router.delete('/:deliveryId/files/:fileId', deleteDeliveryFile);
router.post('/:id/confirm', confirmDelivery);

export default router;
