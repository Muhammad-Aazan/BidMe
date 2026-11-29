import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { getSocketIO } from '../sockets/socketManager.js';
import { createNotification } from './notificationService.js';

export class MessageService {
  /**
   * Get or create a conversation between two users
   */
  static async getOrCreateConversation(userId, recipientId, auctionId = null) {
    if (userId.toString() === recipientId.toString()) {
      throw ApiError.badRequest('Cannot start a conversation with yourself');
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      throw ApiError.notFound('Recipient user not found');
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [userId, recipientId] },
      ...(auctionId ? { auction: auctionId } : {})
    }).populate('participants', 'name username avatar');

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [userId, recipientId],
        auction: auctionId || null,
        unreadCounts: new Map()
      });
      conversation = await Conversation.findById(conversation._id).populate(
        'participants',
        'name username avatar'
      );
    }

    return conversation;
  }

  /**
   * Send a message
   */
  static async sendMessage({ senderId, conversationId, message, attachments = [] }) {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw ApiError.notFound('Conversation not found');
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === senderId.toString()
    );
    if (!isParticipant) {
      throw ApiError.forbidden('You are not a participant in this conversation');
    }

    const receiverId = conversation.participants.find(
      (p) => p.toString() !== senderId.toString()
    );

    const newMessage = await Message.create({
      sender: senderId,
      receiver: receiverId,
      conversationId,
      message,
      attachments
    });

    // Update conversation metadata
    conversation.lastMessage = message;
    conversation.lastMessageAt = new Date();

    const currentUnread = conversation.unreadCounts.get(receiverId.toString()) || 0;
    conversation.unreadCounts.set(receiverId.toString(), currentUnread + 1);
    await conversation.save();

    const populatedMessage = await Message.findById(newMessage._id).populate(
      'sender',
      'name username avatar'
    );

    // Socket.IO emission to receiver
    try {
      const io = getSocketIO();
      if (io) {
        io.to(`conversation:${conversationId}`).emit('new_message', populatedMessage);
        io.to(`user:${receiverId.toString()}`).emit('message_received', {
          conversationId,
          message: populatedMessage
        });
      }
    } catch {
      // Socket not active
    }

    // In-app notification to receiver
    createNotification({
      userId: receiverId,
      title: 'New Message',
      message: `You received a message from ${populatedMessage.sender.name}`,
      type: 'new_message',
      data: { conversationId, messageId: newMessage._id }
    });

    return populatedMessage;
  }

  /**
   * Get messages in a conversation
   */
  static async getMessages(conversationId, userId, page = 1, limit = 50) {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw ApiError.notFound('Conversation not found');
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === userId.toString()
    );
    if (!isParticipant) {
      throw ApiError.forbidden('You are not a participant in this conversation');
    }

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      Message.find({ conversationId })
        .populate('sender', 'name username avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ conversationId })
    ]);

    // Mark messages as read for this user
    await Message.updateMany(
      { conversationId, receiver: userId, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );

    conversation.unreadCounts.set(userId.toString(), 0);
    await conversation.save();

    return { messages: messages.reverse(), total, page, limit };
  }

  /**
   * Get user conversations list
   */
  static async getUserConversations(userId) {
    const conversations = await Conversation.find({
      participants: userId
    })
      .populate('participants', 'name username avatar')
      .populate('auction', 'title slug currentHighestBid')
      .sort({ lastMessageAt: -1 });

    return conversations.map((conv) => {
      const otherParticipant = conv.participants.find(
        (p) => p._id.toString() !== userId.toString()
      );
      const unreadCount = conv.unreadCounts?.get(userId.toString()) || 0;
      return {
        _id: conv._id,
        otherParticipant,
        auction: conv.auction,
        lastMessage: conv.lastMessage,
        lastMessageAt: conv.lastMessageAt,
        unreadCount
      };
    });
  }
}
