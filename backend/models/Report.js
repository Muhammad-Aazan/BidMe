import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Report requires a reporter']
    },
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: [true, 'Report requires a target auction']
    },
    reason: {
      type: String,
      required: [true, 'Please provide a report reason'],
      enum: [
        'copyright_infringement',
        'malware_or_virus',
        'fraud_or_scam',
        'misleading_description',
        'prohibited_content',
        'other'
      ]
    },
    description: {
      type: String,
      required: [true, 'Please describe the issue'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'resolved', 'dismissed'],
      default: 'pending'
    },
    adminNotes: {
      type: String,
      default: ''
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reviewedAt: {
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

reportSchema.index({ auction: 1, status: 1 });
reportSchema.index({ reporter: 1, auction: 1 }, { unique: true });

export const Report = mongoose.model('Report', reportSchema);
