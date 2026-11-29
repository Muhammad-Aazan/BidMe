import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Transaction requires a buyer']
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Transaction requires a seller']
    },
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: [true, 'Transaction requires an auction']
    },
    amount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Amount cannot be negative']
    },
    platformCommission: {
      type: Number,
      required: [true, 'Platform commission is required'],
      default: 0
    },
    sellerAmount: {
      type: Number,
      required: [true, 'Seller amount is required'],
      default: 0
    },
    commissionPercent: {
      type: Number,
      default: 10
    },
    paymentProvider: {
      type: String,
      enum: ['stripe', 'mock', 'paypal'],
      default: 'mock'
    },
    paymentReference: {
      type: String,
      required: [true, 'Payment reference or session ID is required']
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    payoutStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    refundStatus: {
      type: String,
      enum: ['none', 'requested', 'approved', 'rejected', 'refunded'],
      default: 'none'
    },
    refundReason: {
      type: String,
      default: null
    },
    paidAt: {
      type: Date,
      default: null
    },
    refundedAt: {
      type: Date,
      default: null
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
transactionSchema.index({ paymentReference: 1 }, { unique: true });
transactionSchema.index({ buyer: 1, createdAt: -1 });
transactionSchema.index({ seller: 1, createdAt: -1 });
transactionSchema.index({ auction: 1 });
transactionSchema.index({ paymentStatus: 1, payoutStatus: 1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
