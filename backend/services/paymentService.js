import { Auction } from '../models/Auction.js';
import { Transaction } from '../models/Transaction.js';
import { Delivery } from '../models/Delivery.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { getPaymentProvider } from './payment/paymentProviders.js';
import { sendPaymentSuccessEmail } from './emailService.js';
import { createNotification } from './notificationService.js';
import { getSocketIO } from '../sockets/socketManager.js';

export class PaymentService {
  /**
   * Create a checkout session for winning bidder or buy-now purchase
   */
  static async createCheckoutSession({ auctionId, buyerId, returnUrl = null }) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    const buyer = await User.findById(buyerId);
    if (!buyer) {
      throw ApiError.notFound('Buyer not found');
    }

    if (auction.seller.toString() === buyerId.toString()) {
      throw ApiError.forbidden('Sellers cannot purchase their own auction listing');
    }

    // Determine purchase type: Won Auction vs Buy-Now
    let purchaseAmount = 0;
    if (auction.status === 'sold') {
      if (auction.winner?.toString() !== buyerId.toString()) {
        throw ApiError.forbidden('You are not the winning bidder of this auction');
      }
      purchaseAmount = auction.currentHighestBid;
    } else if (auction.status === 'active' && auction.buyNowPrice) {
      purchaseAmount = auction.buyNowPrice;
    } else {
      throw ApiError.badRequest(`Auction is not in a payable state (status: ${auction.status})`);
    }

    // Check if an existing completed transaction already exists
    const existingTransaction = await Transaction.findOne({
      auction: auctionId,
      paymentStatus: 'completed'
    });

    if (existingTransaction) {
      throw ApiError.badRequest('This auction has already been paid for');
    }

    const provider = getPaymentProvider();
    const session = await provider.createCheckoutSession({
      auction,
      amount: purchaseAmount,
      buyer,
      returnUrl
    });

    const commissionPercent = env.PLATFORM_COMMISSION_PERCENT;
    const platformCommission = (purchaseAmount * commissionPercent) / 100;
    const sellerAmount = purchaseAmount - platformCommission;

    // Create or update pending transaction record
    await Transaction.findOneAndUpdate(
      { paymentReference: session.sessionId },
      {
        buyer: buyerId,
        seller: auction.seller,
        auction: auctionId,
        amount: purchaseAmount,
        platformCommission,
        sellerAmount,
        commissionPercent,
        paymentProvider: session.provider,
        paymentReference: session.sessionId,
        paymentStatus: 'pending',
        payoutStatus: 'pending'
      },
      { upsert: true, new: true }
    );

    return session;
  }

  /**
   * Server-side verification and payment completion
   */
  static async verifyAndFinalizePayment(paymentReference) {
    const transaction = await Transaction.findOne({ paymentReference }).populate(
      'buyer seller auction'
    );

    if (!transaction) {
      throw ApiError.notFound('Transaction reference not found');
    }

    if (transaction.paymentStatus === 'completed') {
      return {
        alreadyCompleted: true,
        transaction
      };
    }

    const provider = getPaymentProvider(transaction.paymentProvider);
    const verification = await provider.verifyPayment(paymentReference);

    if (!verification.success) {
      transaction.paymentStatus = 'failed';
      await transaction.save();
      throw ApiError.badRequest('Payment verification failed with provider');
    }

    // Mark transaction completed
    transaction.paymentStatus = 'completed';
    transaction.paidAt = new Date();
    await transaction.save();

    // Mark auction as sold if not already
    const auction = await Auction.findById(transaction.auction._id);
    if (auction) {
      const wasActive = auction.status === 'active';
      auction.status = 'sold';
      auction.winner = transaction.buyer._id;
      if (transaction.amount > (auction.currentHighestBid || 0)) {
        auction.currentHighestBid = transaction.amount;
      }
      await auction.save();

      if (wasActive) {
        try {
          const io = getSocketIO();
          if (io) {
            io.to(`auction:${auction._id.toString()}`).emit('auction_ended', {
              auctionId: auction._id.toString(),
              status: 'sold',
              finalPrice: auction.currentHighestBid,
              winner: transaction.buyer._id.toString(),
              buyNow: true
            });
          }
        } catch {
          // Socket not initialized
        }
      }
    }

    // Initialize software Delivery record
    await Delivery.findOneAndUpdate(
      { transaction: transaction._id },
      {
        auction: transaction.auction._id,
        transaction: transaction._id,
        seller: transaction.seller._id,
        buyer: transaction.buyer._id,
        deliveryStatus: 'pending'
      },
      { upsert: true, new: true }
    );

    // Update seller sales statistics
    await User.findByIdAndUpdate(transaction.seller._id, {
      $inc: { totalSales: 1, totalEarnings: transaction.sellerAmount }
    });

    // Notify buyer
    await createNotification({
      userId: transaction.buyer._id,
      title: 'Payment Successful!',
      message: `Your payment of $${transaction.amount.toLocaleString()} for "${transaction.auction.title}" was confirmed. Software delivery has been initiated.`,
      type: 'payment_success',
      relatedAuction: transaction.auction._id,
      data: { transactionId: transaction._id }
    });

    if (transaction.buyer.email) {
      sendPaymentSuccessEmail(
        transaction.buyer.email,
        transaction.buyer.name,
        transaction.auction.title,
        transaction.amount,
        transaction._id
      ).catch((err) => logger.error(`Payment email error: ${err.message}`));
    }

    // Notify seller to fulfill software delivery
    await createNotification({
      userId: transaction.seller._id,
      title: 'Payment Received - Delivery Required',
      message: `Buyer @${transaction.buyer.username} has paid $${transaction.amount.toLocaleString()} for "${transaction.auction.title}". Please upload software files or provide credentials.`,
      type: 'delivery_update',
      relatedAuction: transaction.auction._id,
      data: { transactionId: transaction._id }
    });

    return {
      success: true,
      transaction
    };
  }

  /**
   * Handle provider webhooks
   */
  static async handleWebhook(payload, signature, providerName = 'mock') {
    const provider = getPaymentProvider(providerName);
    const isValid = await provider.verifyWebhookSignature(payload, signature);

    if (!isValid) {
      throw ApiError.badRequest('Invalid webhook signature');
    }

    // In a real Stripe webhook, payload has event.data.object.id
    const sessionId = payload?.data?.object?.id || payload?.sessionId || payload?.session_id;

    if (sessionId) {
      await PaymentService.verifyAndFinalizePayment(sessionId);
    }

    return { received: true };
  }

  /**
   * Admin process refund
   */
  static async processRefund(transactionId, reason = 'Administrative refund') {
    const transaction = await Transaction.findById(transactionId).populate('seller buyer auction');
    if (!transaction) {
      throw ApiError.notFound('Transaction not found');
    }

    if (transaction.paymentStatus !== 'completed') {
      throw ApiError.badRequest('Only completed transactions can be refunded');
    }

    if (transaction.refundStatus === 'refunded') {
      throw ApiError.badRequest('Transaction is already refunded');
    }

    const provider = getPaymentProvider(transaction.paymentProvider);
    await provider.processRefund(transaction, reason);

    transaction.paymentStatus = 'refunded';
    transaction.refundStatus = 'refunded';
    transaction.refundReason = reason;
    transaction.refundedAt = new Date();
    await transaction.save();

    // Deduct from seller earnings
    await User.findByIdAndUpdate(transaction.seller._id, {
      $inc: { totalEarnings: -transaction.sellerAmount }
    });

    // Notify buyer
    await createNotification({
      userId: transaction.buyer._id,
      title: 'Refund Processed',
      message: `A refund of $${transaction.amount.toLocaleString()} has been processed for "${transaction.auction.title}".`,
      type: 'system',
      relatedAuction: transaction.auction._id
    });

    return transaction;
  }

  /**
   * Get user transactions
   */
  static async getUserTransactions(userId, userRole, query = {}) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const filter = {};
    if (userRole === 'admin' && query.all === 'true') {
      // Admin view all
    } else if (query.as === 'seller') {
      filter.seller = userId;
    } else {
      filter.$or = [{ buyer: userId }, { seller: userId }];
    }

    if (query.paymentStatus) {
      filter.paymentStatus = query.paymentStatus;
    }

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate('buyer', 'name username email')
        .populate('seller', 'name username email')
        .populate('auction', 'title slug softwareType currentHighestBid')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(filter)
    ]);

    return { transactions, total, page, limit };
  }
}
