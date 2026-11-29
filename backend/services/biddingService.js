import { Auction } from '../models/Auction.js';
import { Bid } from '../models/Bid.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sendOutbidNotificationEmail } from './emailService.js';
import { createNotification } from './notificationService.js';
import { getSocketIO } from '../sockets/socketManager.js';
import { logger } from '../config/logger.js';

export class BiddingService {
  /**
   * Place a bid on an active auction with atomic concurrency and anti-sniping protection
   */
  static async placeBid({ auctionId, bidderId, amount, ipAddress = '' }) {
    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      throw ApiError.badRequest('Invalid bid amount');
    }

    const bidder = await User.findById(bidderId);
    if (!bidder) {
      throw ApiError.unauthorized('Bidder not found');
    }

    if (bidder.isSuspended) {
      throw ApiError.forbidden('Your account is suspended');
    }

    if (!bidder.isVerified) {
      throw ApiError.forbidden('Please verify your email before placing bids');
    }

    // Maximum 3 retry attempts for simultaneous bid contention
    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      attempt++;

      const auction = await Auction.findById(auctionId);
      if (!auction) {
        throw ApiError.notFound('Auction not found');
      }

      if (auction.status !== 'active') {
        throw ApiError.badRequest(`Cannot bid on auction with status: ${auction.status}`);
      }

      const now = new Date();
      if (now >= new Date(auction.endTime)) {
        throw ApiError.badRequest('Auction has already ended');
      }

      if (now < new Date(auction.startTime)) {
        throw ApiError.badRequest('Auction has not started yet');
      }

      if (auction.seller.toString() === bidderId.toString()) {
        throw ApiError.badRequest('Sellers are not allowed to bid on their own auctions');
      }

      // Calculate minimum required bid
      let minRequired;
      if (auction.currentHighestBid === 0) {
        minRequired = auction.startingPrice;
      } else {
        minRequired = auction.currentHighestBid + auction.minimumBidIncrement;
      }

      if (numericAmount < minRequired) {
        throw ApiError.badRequest(
          `Bid amount must be at least $${minRequired.toLocaleString()} (current highest: $${auction.currentHighestBid.toLocaleString()}, increment: $${auction.minimumBidIncrement.toLocaleString()})`
        );
      }

      // Check anti-sniping: if bid placed in last 30 seconds of auction
      const timeRemainingMs = new Date(auction.endTime).getTime() - now.getTime();
      const isAntiSnipingTriggered = timeRemainingMs <= 30 * 1000; // <= 30 seconds
      let newEndTime = auction.endTime;

      const updateQuery = {
        $set: { currentHighestBid: numericAmount },
        $inc: { totalBids: 1 }
      };

      if (isAntiSnipingTriggered) {
        // Extend auction by 30 seconds
        newEndTime = new Date(new Date(auction.endTime).getTime() + 30 * 1000);
        updateQuery.$set.endTime = newEndTime;
        updateQuery.$inc.extensionCount = 1;
        logger.info(
          `Anti-sniping triggered for auction ${auction._id}. Extended to ${newEndTime.toISOString()}`
        );
      }

      // Atomic conditional update
      const updatedAuction = await Auction.findOneAndUpdate(
        {
          _id: auctionId,
          status: 'active',
          endTime: { $gt: now },
          currentHighestBid: auction.currentHighestBid // Conditional optimistic concurrency lock
        },
        updateQuery,
        { new: true }
      );

      if (!updatedAuction) {
        // Race condition: another bid modified currentHighestBid simultaneously.
        // Retry loop will re-check with newest highest bid.
        logger.warn(
          `Bid contention on auction ${auctionId}. Retrying attempt ${attempt}/${maxRetries}...`
        );
        continue;
      }

      // Find previous highest winning bid to mark as outbid
      const previousWinningBid = await Bid.findOne({
        auction: auctionId,
        status: 'winning'
      }).populate('bidder', 'name email');

      if (previousWinningBid) {
        previousWinningBid.status = 'outbid';
        await previousWinningBid.save();
      }

      // Create new winning bid record
      const newBid = await Bid.create({
        auction: auctionId,
        bidder: bidderId,
        amount: numericAmount,
        status: 'winning',
        ipAddress
      });

      // Prepare populated response
      const populatedBid = await Bid.findById(newBid._id).populate(
        'bidder',
        'name username avatar'
      );

      // Real-time broadcasts over Socket.IO
      try {
        const io = getSocketIO();
        if (io) {
          const roomName = `auction:${auctionId.toString()}`;

          // Broadcast new highest bid to room
          io.to(roomName).emit('new_highest_bid', {
            auctionId: auctionId.toString(),
            bid: {
              _id: populatedBid._id,
              amount: populatedBid.amount,
              bidder: {
                _id: populatedBid.bidder._id,
                name: populatedBid.bidder.name,
                username: populatedBid.bidder.username,
                avatar: populatedBid.bidder.avatar
              },
              timestamp: populatedBid.timestamp,
              status: populatedBid.status
            },
            currentHighestBid: updatedAuction.currentHighestBid,
            totalBids: updatedAuction.totalBids,
            nextMinimumBid: updatedAuction.currentHighestBid + updatedAuction.minimumBidIncrement,
            endTime: updatedAuction.endTime
          });

          // If extended by anti-sniping, broadcast extension
          if (isAntiSnipingTriggered) {
            io.to(roomName).emit('auction_extended', {
              auctionId: auctionId.toString(),
              newEndTime: updatedAuction.endTime,
              extendedSeconds: 30,
              message: 'Auction extended by 30 seconds due to late bid!'
            });
          }

          // Outbid notification to previous winning bidder
          if (
            previousWinningBid &&
            previousWinningBid.bidder._id.toString() !== bidderId.toString()
          ) {
            io.to(`user:${previousWinningBid.bidder._id.toString()}`).emit('outbid_alert', {
              auctionId: auctionId.toString(),
              auctionTitle: updatedAuction.title,
              newHighestBid: numericAmount
            });
          }
        }
      } catch (socketErr) {
        logger.error(`Socket broadcast error: ${socketErr.message}`);
      }

      // Asynchronous notifications & emails
      createNotification({
        userId: updatedAuction.seller,
        title: 'New Bid Received!',
        message: `@${bidder.username} placed a bid of $${numericAmount.toLocaleString()} on your auction "${updatedAuction.title}".`,
        type: 'new_bid',
        relatedAuction: auctionId,
        data: { amount: numericAmount }
      }).catch((err) => logger.error(`Seller new-bid notification error: ${err.message}`));

      if (
        previousWinningBid &&
        previousWinningBid.bidder._id.toString() !== bidderId.toString()
      ) {
        createNotification({
          userId: previousWinningBid.bidder._id,
          title: 'You Have Been Outbid!',
          message: `Another user bid $${numericAmount.toLocaleString()} on "${updatedAuction.title}". Place a higher bid now!`,
          type: 'outbid',
          relatedAuction: auctionId,
          data: { newHighestBid: numericAmount }
        }).catch((err) => logger.error(`Outbid notification error: ${err.message}`));

        if (previousWinningBid.bidder.email) {
          sendOutbidNotificationEmail(
            previousWinningBid.bidder.email,
            previousWinningBid.bidder.name,
            updatedAuction.title,
            numericAmount,
            updatedAuction.slug
          ).catch((err) => logger.error(`Outbid email error: ${err.message}`));
        }
      }

      return {
        bid: populatedBid,
        auction: {
          id: updatedAuction._id,
          currentHighestBid: updatedAuction.currentHighestBid,
          totalBids: updatedAuction.totalBids,
          nextMinimumBid: updatedAuction.currentHighestBid + updatedAuction.minimumBidIncrement,
          endTime: updatedAuction.endTime,
          isExtended: isAntiSnipingTriggered
        }
      };
    }

    throw ApiError.conflict(
      'Could not process bid due to high simultaneous bidding volume. Please try again with a higher amount.'
    );
  }

  /**
   * Get bid history for an auction
   */
  static async getAuctionBids(auctionId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [bids, total] = await Promise.all([
      Bid.find({ auction: auctionId })
        .populate('bidder', 'name username avatar')
        .sort({ amount: -1, timestamp: -1 })
        .skip(skip)
        .limit(limit),
      Bid.countDocuments({ auction: auctionId })
    ]);

    return { bids, total, page, limit };
  }
}
