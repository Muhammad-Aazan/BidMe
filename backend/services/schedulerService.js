import { Auction } from '../models/Auction.js';
import { Bid } from '../models/Bid.js';
import { User } from '../models/User.js';
import { Watchlist } from '../models/Watchlist.js';
import { logger } from '../config/logger.js';
import { sendAuctionWonEmail } from './emailService.js';
import { createNotification } from './notificationService.js';
import { getSocketIO } from '../sockets/socketManager.js';

let schedulerInterval = null;
let isProcessing = false;

/**
 * Activate approved auctions whose startTime has arrived
 */
export const checkAndStartAuctions = async () => {
  const now = new Date();
  const pendingAuctions = await Auction.find({
    status: 'approved',
    startTime: { $lte: now },
    endTime: { $gt: now }
  });

  for (const auction of pendingAuctions) {
    try {
      auction.status = 'active';
      await auction.save();
      logger.info(`Auction activated: "${auction.title}" (ID: ${auction._id})`);

      try {
        const io = getSocketIO();
        if (io) {
          io.to(`auction:${auction._id.toString()}`).emit('auction_status_change', {
            auctionId: auction._id.toString(),
            status: 'active',
            message: 'Auction is now live for bidding!'
          });
        }
      } catch {
        // Socket not ready
      }
    } catch (err) {
      logger.error(`Error activating auction ${auction._id}: ${err.message}`);
    }
  }
};

/**
 * End active auctions whose endTime has passed
 */
export const checkAndEndExpiredAuctions = async () => {
  const now = new Date();
  const expiredAuctions = await Auction.find({
    status: 'active',
    endTime: { $lte: now }
  }).populate('seller');

  for (const auction of expiredAuctions) {
    try {
      logger.info(`Processing expired auction: "${auction.title}" (ID: ${auction._id})`);

      // Check if any bids were placed
      if (auction.currentHighestBid > 0) {
        const winningBid = await Bid.findOne({
          auction: auction._id,
          status: 'winning'
        }).populate('bidder');

        // Check if reserve price was met
        if (auction.reservePrice > 0 && auction.currentHighestBid < auction.reservePrice) {
          auction.status = 'unsold';
          await auction.save();

          logger.info(`Auction ${auction._id} marked UNSOLD: Reserve price not met`);

          // Notify seller
          if (auction.seller) {
            await createNotification({
              userId: auction.seller._id,
              title: 'Auction Ended - Reserve Price Not Met',
              message: `Your auction "${auction.title}" ended at $${auction.currentHighestBid.toLocaleString()}, which did not meet your reserve price of $${auction.reservePrice.toLocaleString()}.`,
              type: 'system',
              relatedAuction: auction._id
            });
          }

          // Notify highest bidder
          if (winningBid?.bidder) {
            await createNotification({
              userId: winningBid.bidder._id,
              title: 'Auction Ended - Reserve Not Met',
              message: `The auction "${auction.title}" has ended, but the seller's reserve price was not reached.`,
              type: 'auction_lost',
              relatedAuction: auction._id
            });
          }
        } else if (winningBid && winningBid.bidder) {
          // Winner identified!
          auction.status = 'sold';
          auction.winner = winningBid.bidder._id;
          await auction.save();

          winningBid.status = 'won';
          await winningBid.save();

          logger.info(
            `Auction ${auction._id} SOLD to winner ${winningBid.bidder.name} for $${auction.currentHighestBid}`
          );

          // In-app notification & email to winner
          await createNotification({
            userId: winningBid.bidder._id,
            title: 'You Won the Auction!',
            message: `Congratulations! You won the auction for "${auction.title}" with a winning bid of $${auction.currentHighestBid.toLocaleString()}. Please complete your payment.`,
            type: 'auction_won',
            relatedAuction: auction._id,
            data: { winningBid: auction.currentHighestBid }
          });

          if (winningBid.bidder.email) {
            await sendAuctionWonEmail(
              winningBid.bidder.email,
              winningBid.bidder.name,
              auction.title,
              auction.currentHighestBid,
              auction._id
            );
          }

          // In-app notification to seller
          if (auction.seller) {
            await createNotification({
              userId: auction.seller._id,
              title: 'Auction Successfully Ended with Winner!',
              message: `Your auction "${auction.title}" ended successfully with a winning bid of $${auction.currentHighestBid.toLocaleString()} by @${winningBid.bidder.username}.`,
              type: 'system',
              relatedAuction: auction._id
            });
          }

          // Notify losing bidders
          try {
            const losingBidderIds = await Bid.distinct('bidder', {
              auction: auction._id,
              bidder: { $ne: winningBid.bidder._id }
            });
            for (const loserId of losingBidderIds) {
              await createNotification({
                userId: loserId,
                title: 'Auction Ended',
                message: `The auction for "${auction.title}" has ended with a winning bid of $${auction.currentHighestBid.toLocaleString()}.`,
                type: 'auction_lost',
                relatedAuction: auction._id
              });
            }
          } catch {
            // Optional notification fallback in mocked tests
          }
        } else {
          auction.status = 'unsold';
          await auction.save();
        }
      } else {
        // No bids placed
        auction.status = 'unsold';
        await auction.save();

        logger.info(`Auction ${auction._id} marked UNSOLD: No bids received`);

        if (auction.seller) {
          await createNotification({
            userId: auction.seller._id,
            title: 'Auction Ended - No Bids',
            message: `Your auction listing "${auction.title}" ended with no bids placed.`,
            type: 'system',
            relatedAuction: auction._id
          });
        }
      }

      // Broadcast auction end over Socket.IO
      try {
        const io = getSocketIO();
        if (io) {
          io.to(`auction:${auction._id.toString()}`).emit('auction_ended', {
            auctionId: auction._id.toString(),
            status: auction.status,
            finalPrice: auction.currentHighestBid,
            winner: auction.winner ? auction.winner.toString() : null
          });
        }
      } catch {
        // Socket broadcast fallback
      }
    } catch (err) {
      logger.error(`Error ending auction ${auction._id}: ${err.message}`);
    }
  }
};

/**
 * Notify watchers and bidders when an active auction has <= 30 minutes remaining
 */
export const checkAndNotifyEndingSoonAuctions = async () => {
  const now = new Date();
  const thirtyMinsFromNow = new Date(now.getTime() + 30 * 60 * 1000);

  const endingSoonAuctions = await Auction.find({
    status: 'active',
    endingSoonNotified: { $ne: true },
    endTime: { $gt: now, $lte: thirtyMinsFromNow }
  });

  for (const auction of endingSoonAuctions) {
    try {
      auction.endingSoonNotified = true;
      await auction.save();

      // Gather unique interested users (watchers + bidders)
      const [watcherIds, bidderIds] = await Promise.all([
        Watchlist.distinct('user', { auction: auction._id }),
        Bid.distinct('bidder', { auction: auction._id })
      ]);

      const userIdSet = new Set([
        ...watcherIds.map((id) => id.toString()),
        ...bidderIds.map((id) => id.toString())
      ]);

      for (const userId of userIdSet) {
        await createNotification({
          userId,
          title: 'Auction Ending Soon!',
          message: `"${auction.title}" is ending in less than 30 minutes. Current highest bid: $${(
            auction.currentHighestBid || auction.startingPrice
          ).toLocaleString()}.`,
          type: 'ending_soon',
          relatedAuction: auction._id
        });
      }

      try {
        const io = getSocketIO();
        if (io) {
          io.to(`auction:${auction._id.toString()}`).emit('auction_ending_soon', {
            auctionId: auction._id.toString(),
            endTime: auction.endTime,
            message: 'Less than 30 minutes remaining!'
          });
        }
      } catch {
        // Socket not active
      }
    } catch (err) {
      logger.error(`Error sending ending-soon notifications for ${auction._id}: ${err.message}`);
    }
  }
};

/**
 * Main scheduler tick
 */
export const runSchedulerCycle = async () => {
  if (isProcessing) return;
  isProcessing = true;
  try {
    await checkAndStartAuctions();
    await checkAndNotifyEndingSoonAuctions();
    await checkAndEndExpiredAuctions();
  } catch (error) {
    logger.error(`Scheduler cycle error: ${error.message}`);
  } finally {
    isProcessing = false;
  }
};

/**
 * Start background scheduler
 */
export const startAuctionScheduler = (intervalMs = 5000) => {
  if (schedulerInterval) return;
  logger.info(`Auction Background Scheduler started (interval: ${intervalMs}ms)`);
  schedulerInterval = setInterval(runSchedulerCycle, intervalMs);
};

/**
 * Stop background scheduler
 */
export const stopAuctionScheduler = () => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    logger.info('Auction Background Scheduler stopped');
  }
};
