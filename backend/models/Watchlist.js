import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Watchlist item must belong to a user']
    },
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: [true, 'Watchlist item must reference an auction']
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Prevent duplicate watchlist entries for the same user and auction
watchlistSchema.index({ user: 1, auction: 1 }, { unique: true });
watchlistSchema.index({ user: 1, createdAt: -1 });

export const Watchlist = mongoose.model('Watchlist', watchlistSchema);
