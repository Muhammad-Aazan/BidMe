import mongoose from 'mongoose';
import slugify from 'slugify';

const auctionSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Auction must have a seller']
    },
    title: {
      type: String,
      required: [true, 'Please provide auction title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide auction description'],
      trim: true,
      maxlength: [10000, 'Description cannot exceed 10,000 characters']
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please select a category']
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: null },
        isPrimary: { type: Boolean, default: false }
      }
    ],
    demoVideo: {
      url: { type: String, default: null },
      publicId: { type: String, default: null }
    },
    demoUrl: {
      type: String,
      trim: true,
      default: ''
    },
    technologies: [
      {
        type: String,
        trim: true
      }
    ],
    softwareType: {
      type: String,
      required: [true, 'Please specify the software type'],
      enum: [
        'saas_application',
        'web_application',
        'mobile_application',
        'ai_tool_agent',
        'desktop_application',
        'browser_extension',
        'script_automation',
        'software_business'
      ]
    },
    sellingModel: {
      type: String,
      required: [true, 'Please specify the selling model'],
      enum: [
        'source_code_transfer',
        'lifetime_access',
        'complete_business'
      ],
      default: 'source_code_transfer'
    },
    deliveryType: {
      type: String,
      required: [true, 'Please select delivery type'],
      enum: ['instant_download', 'manual_transfer', 'service_credentials'],
      default: 'manual_transfer'
    },
    sourceCodeIncluded: {
      type: Boolean,
      default: true
    },
    ownershipTransfer: {
      type: Boolean,
      default: true
    },
    startingPrice: {
      type: Number,
      required: [true, 'Please provide a starting price'],
      min: [1, 'Starting price must be at least $1']
    },
    currentHighestBid: {
      type: Number,
      default: 0,
      min: [0, 'Highest bid cannot be negative']
    },
    minimumBidIncrement: {
      type: Number,
      default: 10,
      min: [1, 'Minimum bid increment must be at least $1']
    },
    reservePrice: {
      type: Number,
      default: 0,
      min: [0, 'Reserve price cannot be negative']
    },
    buyNowPrice: {
      type: Number,
      default: null,
      min: [1, 'Buy now price must be at least $1']
    },
    startTime: {
      type: Date,
      required: [true, 'Please specify start time']
    },
    endTime: {
      type: Date,
      required: [true, 'Please specify end time']
    },
    status: {
      type: String,
      enum: [
        'draft',
        'pending_approval',
        'approved',
        'active',
        'ended',
        'sold',
        'unsold',
        'cancelled'
      ],
      default: 'draft'
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    totalBids: {
      type: Number,
      default: 0
    },
    featured: {
      type: Boolean,
      default: false
    },
    rejectionReason: {
      type: String,
      default: null
    },
    viewsCount: {
      type: Number,
      default: 0
    },
    extensionCount: {
      type: Number,
      default: 0
    },
    endingSoonNotified: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for high performance querying & live auctions
auctionSchema.index({ status: 1, endTime: 1 });
auctionSchema.index({ status: 1, startTime: 1 });
auctionSchema.index({ status: 1, featured: -1, createdAt: -1 });
auctionSchema.index({ seller: 1, status: 1 });
auctionSchema.index({ category: 1, status: 1 });
auctionSchema.index({ softwareType: 1, status: 1 });
auctionSchema.index({ startingPrice: 1, currentHighestBid: 1 });
auctionSchema.index({ title: 'text', description: 'text', technologies: 'text' });

// Auto-generate unique slug
auctionSchema.pre('save', async function (next) {
  if (this.isModified('title') || !this.slug) {
    const baseSlug = slugify(this.title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;
    // ensure uniqueness
    const AuctionModel = mongoose.model('Auction');
    while (await AuctionModel.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    this.slug = slug;
  }
  next();
});

// Virtual for time remaining in milliseconds
auctionSchema.virtual('timeRemaining').get(function () {
  if (!this.endTime) return 0;
  const remaining = new Date(this.endTime).getTime() - Date.now();
  return remaining > 0 ? remaining : 0;
});

// Virtual for minimum next bid
auctionSchema.virtual('nextMinimumBid').get(function () {
  if (this.currentHighestBid > 0) {
    return this.currentHighestBid + this.minimumBidIncrement;
  }
  return this.startingPrice;
});

export const Auction = mongoose.model('Auction', auctionSchema);
