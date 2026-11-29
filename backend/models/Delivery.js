import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: [true, 'Delivery requires an auction']
    },
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      required: [true, 'Delivery requires a transaction']
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Delivery requires a seller']
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Delivery requires a buyer']
    },
    files: [
      {
        fileId: { type: String, required: true },
        originalName: { type: String, required: true },
        storagePath: { type: String, required: true }, // private local storage
        fileSize: { type: Number, required: true },
        mimeType: { type: String, required: true },
        checksum: { type: String, default: null },
        uploadedAt: { type: Date, default: Date.now }
      }
    ],
    downloadLinks: [
      {
        title: { type: String, required: true },
        url: { type: String, required: true },
        description: { type: String, default: '' },
        expiresAt: { type: Date, default: null }
      }
    ],
    credentials: [
      {
        service: { type: String, required: true },
        username: { type: String, default: '' },
        secretInfo: { type: String, required: true },
        notes: { type: String, default: '' }
      }
    ],
    deliveryStatus: {
      type: String,
      enum: ['pending', 'files_uploaded', 'credentials_sent', 'delivered', 'confirmed', 'disputed'],
      default: 'pending'
    },
    buyerConfirmation: {
      confirmed: { type: Boolean, default: false },
      confirmedAt: { type: Date, default: null },
      feedback: { type: String, default: '' }
    },
    downloadLogs: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        fileId: { type: String, required: true },
        ipAddress: { type: String, default: '' },
        downloadedAt: { type: Date, default: Date.now }
      }
    ],
    deliveredAt: {
      type: Date,
      default: null
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

deliverySchema.index({ transaction: 1 }, { unique: true });
deliverySchema.index({ auction: 1 });
deliverySchema.index({ buyer: 1, deliveryStatus: 1 });
deliverySchema.index({ seller: 1, deliveryStatus: 1 });

export const Delivery = mongoose.model('Delivery', deliverySchema);
