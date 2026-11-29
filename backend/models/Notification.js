import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Notification must belong to a user']
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true
    },
    type: {
      type: String,
      required: [true, 'Notification type is required'],
      enum: [
        'otp',
        'verification',
        'new_bid',
        'outbid',
        'ending_soon',
        'auction_won',
        'auction_lost',
        'payment_success',
        'delivery_update',
        'new_message',
        'listing_approved',
        'listing_rejected',
        'dispute_update',
        'system'
      ]
    },
    relatedAuction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      default: null
    },
    isRead: {
      type: Boolean,
      default: false
    },
    data: {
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
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ relatedAuction: 1 });

export const Notification = mongoose.model('Notification', notificationSchema);
