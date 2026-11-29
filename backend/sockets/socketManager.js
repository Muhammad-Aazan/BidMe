import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Conversation } from '../models/Conversation.js';
import { BiddingService } from '../services/biddingService.js';

let io = null;

export const initSocketIO = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://localhost:5173'],
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '') ||
        socket.handshake.query?.token;

      if (!token) {
        // Allow guest connection with read-only access (can watch auctions, but cannot bid)
        socket.user = null;
        return next();
      }

      const decoded = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (user && !user.isSuspended) {
        socket.user = {
          _id: user._id.toString(),
          name: user.name,
          username: user.username,
          role: user.role,
          isVerified: user.isVerified
        };
      } else {
        socket.user = null;
      }
      next();
    } catch (err) {
      // In case of invalid token, allow unauthenticated read-only connection
      socket.user = null;
      next();
    }
  });

  io.on('connection', (socket) => {
    logger.debug(
      `Socket connected: ${socket.id} (User: ${socket.user ? socket.user.username : 'Guest'})`
    );

    // Join user's personal notification room if authenticated
    if (socket.user?._id) {
      socket.join(`user:${socket.user._id}`);
    }

    // Join an auction room for live updates
    socket.on('join_auction', async ({ auctionId }) => {
      if (!auctionId) return;
      const room = `auction:${auctionId}`;
      socket.join(room);
      logger.debug(`Socket ${socket.id} joined room ${room}`);

      // Emit current server time and auction sync data immediately
      try {
        const auction = await Auction.findById(auctionId).select(
          'currentHighestBid totalBids endTime status minimumBidIncrement'
        );
        if (auction) {
          socket.emit('auction_sync', {
            auctionId,
            serverTime: new Date().toISOString(),
            endTime: auction.endTime,
            currentHighestBid: auction.currentHighestBid,
            totalBids: auction.totalBids,
            status: auction.status,
            nextMinimumBid: auction.currentHighestBid + auction.minimumBidIncrement
          });
        }
      } catch (err) {
        logger.error(`Error syncing auction ${auctionId}: ${err.message}`);
      }
    });

    // Leave an auction room
    socket.on('leave_auction', ({ auctionId }) => {
      if (!auctionId) return;
      socket.leave(`auction:${auctionId}`);
      logger.debug(`Socket ${socket.id} left room auction:${auctionId}`);
    });

    // Place bid via Socket.IO
    socket.on('place_bid', async ({ auctionId, amount }, callback) => {
      try {
        if (!socket.user) {
          const errResponse = { success: false, message: 'Authentication required to place bids' };
          if (typeof callback === 'function') callback(errResponse);
          socket.emit('bid_error', errResponse);
          return;
        }

        const ipAddress =
          socket.handshake.headers['x-forwarded-for'] || socket.handshake.address || '';

        const result = await BiddingService.placeBid({
          auctionId,
          bidderId: socket.user._id,
          amount: Number(amount),
          ipAddress
        });

        const successResponse = {
          success: true,
          message: 'Bid placed successfully!',
          data: result
        };

        if (typeof callback === 'function') callback(successResponse);
        socket.emit('bid_success', successResponse);
      } catch (error) {
        const errorResponse = {
          success: false,
          message: error.message || 'Failed to place bid'
        };
        if (typeof callback === 'function') callback(errorResponse);
        socket.emit('bid_error', errorResponse);
      }
    });

    // Countdown / Server Time Synchronization
    socket.on('sync_time', () => {
      socket.emit('time_sync', { serverTime: Date.now() });
    });

    // Messaging: Join conversation room (only authenticated participants)
    socket.on('join_conversation', async ({ conversationId }) => {
      if (!conversationId || !socket.user?._id) return;
      try {
        const conversation = await Conversation.findById(conversationId).select('participants');
        const isParticipant = conversation?.participants?.some(
          (p) => p.toString() === socket.user._id
        );
        if (isParticipant) {
          socket.join(`conversation:${conversationId}`);
        } else {
          socket.emit('conversation_error', {
            message: 'Not authorized to join this conversation'
          });
        }
      } catch (err) {
        logger.error(`Socket join_conversation error: ${err.message}`);
      }
    });

    socket.on('leave_conversation', ({ conversationId }) => {
      if (conversationId) {
        socket.leave(`conversation:${conversationId}`);
      }
    });

    // Typing indicators
    socket.on('typing_start', ({ conversationId }) => {
      if (conversationId && socket.user) {
        socket.to(`conversation:${conversationId}`).emit('user_typing', {
          conversationId,
          user: socket.user.username
        });
      }
    });

    socket.on('typing_stop', ({ conversationId }) => {
      if (conversationId && socket.user) {
        socket.to(`conversation:${conversationId}`).emit('user_stopped_typing', {
          conversationId,
          user: socket.user.username
        });
      }
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getSocketIO = () => {
  return io;
};
