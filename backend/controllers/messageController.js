import { MessageService } from '../services/messageService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/apiResponse.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';

export const getOrCreateConversation = catchAsync(async (req, res) => {
  const { recipientId, auctionId } = req.body;
  const conversation = await MessageService.getOrCreateConversation(
    req.user._id,
    recipientId,
    auctionId
  );
  return sendSuccess(res, 'Conversation retrieved', conversation);
});

export const getUserConversations = catchAsync(async (req, res) => {
  const conversations = await MessageService.getUserConversations(req.user._id);
  return sendSuccess(res, 'Conversations list retrieved', conversations);
});

export const getMessages = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '50', 10);

  const { messages, total } = await MessageService.getMessages(
    req.params.conversationId,
    req.user._id,
    page,
    limit
  );

  return sendPaginated(res, 'Messages retrieved', messages, page, limit, total);
});

export const sendMessage = catchAsync(async (req, res) => {
  const { conversationId, message } = req.body;
  const attachments = [];

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const upload = await uploadBufferToCloudinary(file.buffer, 'bidme/attachments');
      attachments.push({
        name: file.originalname,
        url: upload.url,
        fileType: file.mimetype,
        fileSize: file.size
      });
    }
  }

  const result = await MessageService.sendMessage({
    senderId: req.user._id,
    conversationId,
    message,
    attachments
  });

  return sendCreated(res, 'Message sent successfully', result);
});
