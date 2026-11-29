import express from 'express';
import {
  getOrCreateConversation,
  getUserConversations,
  getMessages,
  sendMessage
} from '../controllers/messageController.js';
import { protect, verifyEmail } from '../middleware/auth.js';
import { uploadMedia } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/conversations', getUserConversations);
router.post('/conversations', getOrCreateConversation);
router.get('/conversations/:conversationId', getMessages);
router.post('/send', verifyEmail, uploadMedia.array('attachments', 5), sendMessage);

export default router;
