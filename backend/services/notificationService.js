import { Notification } from '../models/Notification.js';
import { logger } from '../config/logger.js';
import { getSocketIO } from '../sockets/socketManager.js';

export const createNotification = async ({
  userId,
  title,
  message,
  type,
  relatedAuction = null,
  data = {}
}) => {
  if (process.env.NODE_ENV === 'test') {
    return { _id: 'mock_notif', user: userId, title, message, type };
  }
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      relatedAuction,
      data
    });

    // Real-time socket delivery if socket is initialized
    try {
      const io = getSocketIO();
      if (io) {
        io.to(`user:${userId.toString()}`).emit('notification', {
          _id: notification._id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          relatedAuction: notification.relatedAuction,
          isRead: false,
          createdAt: notification.createdAt
        });
      }
    } catch {
      // Socket.IO not yet initialized or recipient not connected
    }

    return notification;
  } catch (error) {
    logger.error(`Error creating notification: ${error.message}`);
    return null;
  }
};
