import { Dispute } from '../models/Dispute.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../utils/apiError.js';
import { createNotification } from './notificationService.js';
import { PaymentService } from './paymentService.js';

export class DisputeService {
  /**
   * Open a dispute on a transaction
   */
  static async openDispute(buyerId, { transactionId, reason, description, evidence = [] }) {
    const transaction = await Transaction.findById(transactionId).populate('auction');
    if (!transaction) {
      throw ApiError.notFound('Transaction not found');
    }

    if (transaction.buyer.toString() !== buyerId.toString()) {
      throw ApiError.forbidden('Only the buyer of this transaction can open a dispute');
    }

    // Check if open dispute already exists
    const existing = await Dispute.findOne({
      transaction: transactionId,
      status: { $in: ['open', 'under_review'] }
    });

    if (existing) {
      throw ApiError.conflict('An active dispute is already open for this transaction');
    }

    const dispute = await Dispute.create({
      transaction: transactionId,
      buyer: buyerId,
      seller: transaction.seller,
      reason,
      description,
      evidence,
      status: 'open'
    });

    // Notify seller
    await createNotification({
      userId: transaction.seller,
      title: 'Dispute Opened',
      message: `Buyer has opened a dispute regarding "${transaction.auction?.title}": ${reason}. Marketplace moderators will review it.`,
      type: 'dispute_update',
      relatedAuction: transaction.auction?._id
    });

    return dispute;
  }

  /**
   * Get disputes for a user (buyer or seller) or admin (all)
   */
  static async getDisputes(userId, userRole, query = {}) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const filter = {};
    if (userRole !== 'admin') {
      filter.$or = [{ buyer: userId }, { seller: userId }];
    }

    if (query.status) {
      filter.status = query.status;
    }

    const [disputes, total] = await Promise.all([
      Dispute.find(filter)
        .populate('buyer', 'name username email')
        .populate('seller', 'name username email')
        .populate({
          path: 'transaction',
          populate: { path: 'auction', select: 'title slug' }
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Dispute.countDocuments(filter)
    ]);

    return { disputes, total, page, limit };
  }

  /**
   * Admin resolve or update dispute
   */
  static async resolveDispute(disputeId, adminId, { status, adminResponse, refundBuyer = false }) {
    const dispute = await Dispute.findById(disputeId).populate('transaction');
    if (!dispute) {
      throw ApiError.notFound('Dispute not found');
    }

    dispute.status = status;
    dispute.adminResponse = adminResponse;
    dispute.resolvedAt = new Date();
    await dispute.save();

    // If decision resolves in favor of buyer and refund is requested
    if (refundBuyer || status === 'resolved_buyer') {
      try {
        await PaymentService.processRefund(
          dispute.transaction._id,
          `Dispute resolved in favor of buyer: ${adminResponse}`
        );
      } catch (err) {
        // Log refund error if already processed
      }
    }

    // Notify buyer
    await createNotification({
      userId: dispute.buyer,
      title: 'Dispute Status Update',
      message: `Your dispute resolution: Status is now "${status}". Response: ${adminResponse}`,
      type: 'dispute_update'
    });

    // Notify seller
    await createNotification({
      userId: dispute.seller,
      title: 'Dispute Status Update',
      message: `The dispute for transaction has been updated: Status "${status}". Response: ${adminResponse}`,
      type: 'dispute_update'
    });

    return dispute;
  }
}
