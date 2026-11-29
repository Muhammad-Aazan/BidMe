import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema(
  {
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      required: [true, 'Dispute requires a transaction']
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Dispute requires a buyer']
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Dispute requires a seller']
    },
    reason: {
      type: String,
      required: [true, 'Please provide dispute reason'],
      trim: true,
      maxlength: [200, 'Reason cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Please explain the dispute issue'],
      trim: true,
      maxlength: [4000, 'Description cannot exceed 4000 characters']
    },
    evidence: [
      {
        url: { type: String, required: true },
        name: { type: String, default: 'Evidence document' },
        uploadedAt: { type: Date, default: Date.now }
      }
    ],
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved_buyer', 'resolved_seller', 'dismissed'],
      default: 'open'
    },
    adminResponse: {
      type: String,
      default: null
    },
    resolutionNotes: {
      type: String,
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

disputeSchema.index({ transaction: 1 });
disputeSchema.index({ status: 1, createdAt: -1 });
disputeSchema.index({ buyer: 1 });
disputeSchema.index({ seller: 1 });

export const Dispute = mongoose.model('Dispute', disputeSchema);
