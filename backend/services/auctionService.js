import { Auction } from '../models/Auction.js';
import { Category } from '../models/Category.js';
import { Bid } from '../models/Bid.js';
import { User } from '../models/User.js';
import { Report } from '../models/Report.js';
import { ApiError } from '../utils/apiError.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from './cloudinaryService.js';
import { sendListingStatusEmail } from './emailService.js';
import { createNotification } from './notificationService.js';
import { logAuditEvent } from './auditService.js';
import { FALLBACK_AUCTIONS } from '../utils/mockFallback.js';
import mongoose from 'mongoose';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class AuctionService {
  /**
   * Create a new software auction
   */
  static async createAuction(sellerId, data, files = {}) {
    const seller = await User.findById(sellerId);
    if (!seller) {
      throw ApiError.notFound('Seller user account not found');
    }

    if (!seller.isVerified) {
      throw ApiError.forbidden('Only verified sellers can create auction listings');
    }

    const category = await Category.findById(data.category);
    if (!category || !category.isActive) {
      throw ApiError.badRequest('Selected category does not exist or is inactive');
    }

    const start = new Date(data.startTime);
    const end = new Date(data.endTime);

    if (end <= start) {
      throw ApiError.badRequest('End time must be after start time');
    }

    if (data.reservePrice > 0 && data.reservePrice < data.startingPrice) {
      throw ApiError.badRequest('Reserve price cannot be lower than the starting price');
    }

    if (data.buyNowPrice && data.buyNowPrice <= data.startingPrice) {
      throw ApiError.badRequest('Buy now price must be higher than starting price');
    }

    // Process technologies array
    let technologies = data.technologies;
    if (typeof technologies === 'string') {
      technologies = technologies.split(',').map((t) => t.trim()).filter(Boolean);
    }

    // Process uploaded images
    const images = [];
    if (files.images && files.images.length > 0) {
      for (let i = 0; i < files.images.length; i++) {
        const file = files.images[i];
        const upload = await uploadBufferToCloudinary(file.buffer, 'bidme/auctions/images');
        images.push({
          url: upload.url,
          publicId: upload.publicId,
          isPrimary: i === 0
        });
      }
    } else {
      // Default placeholder image
      images.push({
        url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
        publicId: null,
        isPrimary: true
      });
    }

    // Process uploaded demo video if present
    let demoVideo = { url: null, publicId: null };
    if (files.demoVideo && files.demoVideo.length > 0) {
      const videoFile = files.demoVideo[0];
      const upload = await uploadBufferToCloudinary(
        videoFile.buffer,
        'bidme/auctions/videos',
        'video'
      );
      demoVideo = { url: upload.url, publicId: upload.publicId };
    }

    const auction = await Auction.create({
      seller: sellerId,
      title: data.title,
      description: data.description,
      category: data.category,
      technologies,
      softwareType: data.softwareType,
      sellingModel: data.sellingModel,
      deliveryType: data.deliveryType,
      sourceCodeIncluded: data.sourceCodeIncluded !== undefined ? data.sourceCodeIncluded : true,
      ownershipTransfer: data.ownershipTransfer !== undefined ? data.ownershipTransfer : true,
      startingPrice: data.startingPrice,
      currentHighestBid: 0,
      minimumBidIncrement: data.minimumBidIncrement || 10,
      reservePrice: data.reservePrice || 0,
      buyNowPrice: data.buyNowPrice || null,
      startTime: start,
      endTime: end,
      demoUrl: data.demoUrl || '',
      images,
      demoVideo,
      status: data.status === 'pending_approval' ? 'pending_approval' : 'draft'
    });

    return auction;
  }

  /**
   * Update an existing auction
   */
  static async updateAuction(auctionId, userId, userRole, data, files = {}) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction listing not found');
    }

    const isOwner = auction.seller.toString() === userId.toString();
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isAdmin) {
      throw ApiError.forbidden('You are not authorized to edit this auction');
    }

    // If auction is already active or sold, restrict sensitive fields
    const isLocked = ['active', 'sold', 'ended'].includes(auction.status);
    if (isLocked && !isAdmin) {
      // Only allow description, demoUrl, technologies
      if (data.description) auction.description = data.description;
      if (data.demoUrl !== undefined) auction.demoUrl = data.demoUrl;
      if (data.technologies) {
        auction.technologies = Array.isArray(data.technologies)
          ? data.technologies
          : data.technologies.split(',').map((t) => t.trim());
      }
      return await auction.save();
    }

    // Editable when in draft or pending_approval
    const allowedFields = [
      'title',
      'description',
      'category',
      'softwareType',
      'sellingModel',
      'deliveryType',
      'sourceCodeIncluded',
      'ownershipTransfer',
      'startingPrice',
      'minimumBidIncrement',
      'reservePrice',
      'buyNowPrice',
      'startTime',
      'endTime',
      'demoUrl'
    ];

    allowedFields.forEach((field) => {
      if (data[field] !== undefined) {
        auction[field] = data[field];
      }
    });

    if (data.technologies) {
      auction.technologies = Array.isArray(data.technologies)
        ? data.technologies
        : data.technologies.split(',').map((t) => t.trim());
    }

    // Handle new images
    if (files.images && files.images.length > 0) {
      for (const file of files.images) {
        const upload = await uploadBufferToCloudinary(file.buffer, 'bidme/auctions/images');
        auction.images.push({
          url: upload.url,
          publicId: upload.publicId,
          isPrimary: auction.images.length === 0
        });
      }
    }

    // Handle new video
    if (files.demoVideo && files.demoVideo.length > 0) {
      if (auction.demoVideo?.publicId) {
        await deleteFromCloudinary(auction.demoVideo.publicId, 'video');
      }
      const upload = await uploadBufferToCloudinary(
        files.demoVideo[0].buffer,
        'bidme/auctions/videos',
        'video'
      );
      auction.demoVideo = { url: upload.url, publicId: upload.publicId };
    }

    await auction.save();
    return auction;
  }

  /**
   * Delete draft or cancelled auction
   */
  static async deleteAuction(auctionId, userId, userRole) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    const isOwner = auction.seller.toString() === userId.toString();
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isAdmin) {
      throw ApiError.forbidden('You do not have permission to delete this auction');
    }

    if (['active', 'sold'].includes(auction.status)) {
      throw ApiError.badRequest('Cannot delete an active or completed auction with bids');
    }

    // Clean up Cloudinary assets
    for (const img of auction.images) {
      if (img.publicId) await deleteFromCloudinary(img.publicId, 'image');
    }
    if (auction.demoVideo?.publicId) {
      await deleteFromCloudinary(auction.demoVideo.publicId, 'video');
    }

    await auction.deleteOne();
    return { message: 'Auction deleted successfully' };
  }

  /**
   * Submit auction for admin approval
   */
  static async submitForApproval(auctionId, userId) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    if (auction.seller.toString() !== userId.toString()) {
      throw ApiError.forbidden('You can only submit your own auction');
    }

    if (auction.status !== 'draft') {
      throw ApiError.badRequest(`Auction cannot be submitted from current status: ${auction.status}`);
    }

    auction.status = 'pending_approval';
    auction.rejectionReason = null;
    await auction.save();

    return auction;
  }

  /**
   * Admin approve auction
   */
  static async approveAuction(auctionId, adminId) {
    const auction = await Auction.findById(auctionId).populate('seller');
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    const now = new Date();
    // If start time has already arrived, set to active; otherwise keep approved until scheduler triggers it
    if (new Date(auction.startTime) <= now && new Date(auction.endTime) > now) {
      auction.status = 'active';
    } else {
      auction.status = 'approved';
    }

    auction.rejectionReason = null;
    await auction.save();

    if (auction.seller?.email) {
      await sendListingStatusEmail(
        auction.seller.email,
        auction.seller.name,
        auction.title,
        auction.status
      );
      await createNotification({
        userId: auction.seller._id,
        title: 'Auction Approved',
        message: `Your software listing "${auction.title}" was approved and is now ${auction.status}!`,
        type: 'listing_approved',
        relatedAuction: auction._id
      });
    }

    return auction;
  }

  /**
   * Admin reject auction
   */
  static async rejectAuction(auctionId, adminId, reason) {
    const auction = await Auction.findById(auctionId).populate('seller');
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    auction.status = 'draft';
    auction.rejectionReason = reason || 'Does not meet marketplace guidelines';
    await auction.save();

    if (auction.seller?.email) {
      await sendListingStatusEmail(
        auction.seller.email,
        auction.seller.name,
        auction.title,
        'rejected',
        reason
      );
      await createNotification({
        userId: auction.seller._id,
        title: 'Auction Listing Rejected',
        message: `Your software listing "${auction.title}" needs revisions: ${reason}`,
        type: 'listing_rejected',
        relatedAuction: auction._id
      });
    }

    return auction;
  }

  /**
   * Toggle featured status (Admin)
   */
  static async toggleFeatured(auctionId) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }
    auction.featured = !auction.featured;
    await auction.save();
    return auction;
  }

  /**
   * Query all auctions with search, filters, sorting, and pagination
   */
  static async getAllAuctions(query) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '12', 10);

    if (mongoose.connection.readyState !== 1) {
      return { auctions: FALLBACK_AUCTIONS, total: FALLBACK_AUCTIONS.length, page, limit };
    }

    try {
      const skip = (page - 1) * limit;

      const filter = {};

    // By default public browse shows active auctions unless specified
    if (query.status) {
      filter.status = query.status;
    } else {
      filter.status = 'active';
    }

    if (query.category) {
      filter.category = query.category;
    }

    if (query.softwareType) {
      filter.softwareType = query.softwareType;
    }

    if (query.sellingModel) {
      filter.sellingModel = query.sellingModel;
    }

    if (query.featured !== undefined) {
      filter.featured = query.featured === 'true';
    }

    // Price range (match currentHighestBid when bids exist, else startingPrice)
    if (query.minPrice || query.maxPrice) {
      const priceCond = {};
      if (query.minPrice) priceCond.$gte = parseFloat(query.minPrice);
      if (query.maxPrice) priceCond.$lte = parseFloat(query.maxPrice);

      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { currentHighestBid: { $gt: 0, ...priceCond } },
          { currentHighestBid: 0, startingPrice: priceCond }
        ]
      });
    }

    // Text search (regex-escaped to avoid invalid patterns)
    if (query.search) {
      const safeRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: safeRegex },
          { description: safeRegex },
          { technologies: { $in: [safeRegex] } }
        ]
      });
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (query.sortBy === 'ending_soonest') {
      sort = { endTime: 1 };
    } else if (query.sortBy === 'newest') {
      sort = { createdAt: -1 };
    } else if (query.sortBy === 'price_asc') {
      sort = { currentHighestBid: 1, startingPrice: 1 };
    } else if (query.sortBy === 'price_desc') {
      sort = { currentHighestBid: -1, startingPrice: -1 };
    } else if (query.sortBy === 'most_bids') {
      sort = { totalBids: -1 };
    }

    const [auctions, total] = await Promise.all([
      Auction.find(filter)
        .populate('seller', 'name username avatar rating')
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Auction.countDocuments(filter)
    ]);

    return { auctions, total, page, limit };
  } catch {
    return { auctions: FALLBACK_AUCTIONS, total: FALLBACK_AUCTIONS.length, page, limit };
  }
}

  /**
   * Get single auction by ID or slug
   */
  static async getAuctionByIdOrSlug(identifier) {
    if (mongoose.connection.readyState !== 1) {
      const fallback = FALLBACK_AUCTIONS.find(
        (a) => a._id === identifier || a.slug === identifier.toLowerCase()
      );
      if (fallback) return { auction: fallback, recentBids: [] };
    }

    try {
      const isObjectId = identifier.match(/^[0-9a-fA-F]{24}$/);
      const query = isObjectId ? { _id: identifier } : { slug: identifier.toLowerCase() };

      const auction = await Auction.findOne(query)
        .populate('seller', 'name username avatar bio rating totalSales country createdAt sellerProfile')
        .populate('category', 'name slug')
        .populate('winner', 'name username avatar');

      if (!auction) {
        const fallback = FALLBACK_AUCTIONS.find(
          (a) => a._id === identifier || a.slug === identifier.toLowerCase()
        );
        if (fallback) return { auction: fallback, recentBids: [] };
        throw ApiError.notFound('Auction listing not found');
      }

      // Increment views count asynchronously
      Auction.updateOne({ _id: auction._id }, { $inc: { viewsCount: 1 } }).exec();

      // Fetch top recent bids
      const recentBids = await Bid.find({ auction: auction._id })
        .populate('bidder', 'name username avatar')
        .sort({ amount: -1, timestamp: -1 })
        .limit(10);

      return {
        auction,
        recentBids
      };
    } catch (err) {
      const fallback = FALLBACK_AUCTIONS.find(
        (a) => a._id === identifier || a.slug === identifier.toLowerCase()
      );
      if (fallback) return { auction: fallback, recentBids: [] };
      throw err;
    }
  }

  /**
   * Get active auctions
   */
  static async getActiveAuctions(limit = 12) {
    return await Auction.find({ status: 'active' })
      .populate('seller', 'name username avatar')
      .populate('category', 'name slug')
      .sort({ endTime: 1 })
      .limit(limit);
  }

  /**
   * Get featured auctions
   */
  static async getFeaturedAuctions(limit = 6) {
    return await Auction.find({ status: 'active', featured: true })
      .populate('seller', 'name username avatar')
      .populate('category', 'name slug')
      .sort({ totalBids: -1, createdAt: -1 })
      .limit(limit);
  }

  /**
   * Get ending soon auctions
   */
  static async getEndingSoonAuctions(limit = 8) {
    const now = new Date();
    return await Auction.find({
      status: 'active',
      endTime: { $gt: now }
    })
      .populate('seller', 'name username avatar')
      .populate('category', 'name slug')
      .sort({ endTime: 1 })
      .limit(limit);
  }

  /**
   * Get upcoming auctions
   */
  static async getUpcomingAuctions(limit = 8) {
    const now = new Date();
    return await Auction.find({
      status: 'approved',
      startTime: { $gt: now }
    })
      .populate('seller', 'name username avatar')
      .populate('category', 'name slug')
      .sort({ startTime: 1 })
      .limit(limit);
  }

  /**
   * Remove an image from an auction listing
   */
  static async removeAuctionImage(auctionId, imageId, userId, userRole) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    const isOwner = auction.seller.toString() === userId.toString();
    if (!isOwner && userRole !== 'admin') {
      throw ApiError.forbidden('You do not have permission to modify images on this auction');
    }

    const imageIndex = auction.images.findIndex((img) => img._id.toString() === imageId);
    if (imageIndex === -1) {
      throw ApiError.notFound('Image not found on this auction');
    }

    const [removed] = auction.images.splice(imageIndex, 1);
    if (removed.publicId) {
      await deleteFromCloudinary(removed.publicId, 'image');
    }

    if (removed.isPrimary && auction.images.length > 0) {
      auction.images[0].isPrimary = true;
    }

    await auction.save();
    return auction;
  }

  /**
   * Report a suspicious or policy-violating auction listing
   */
  static async reportAuction(auctionId, reporterId, { reason, description }) {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    if (auction.seller.toString() === reporterId.toString()) {
      throw ApiError.badRequest('You cannot report your own listing');
    }

    const existing = await Report.findOne({ auction: auctionId, reporter: reporterId });
    if (existing) {
      throw ApiError.conflict('You have already reported this auction');
    }

    return await Report.create({
      reporter: reporterId,
      auction: auctionId,
      reason,
      description
    });
  }

  /**
   * Admin remove or cancel an auction listing (including active listings)
   */
  static async adminRemoveAuction(auctionId, reason = 'Removed by platform administrator') {
    const auction = await Auction.findById(auctionId).populate('seller', 'name email');
    if (!auction) {
      throw ApiError.notFound('Auction not found');
    }

    if (auction.status === 'sold') {
      throw ApiError.badRequest('Cannot remove an already sold auction; resolve via dispute/refund instead');
    }

    auction.status = 'cancelled';
    auction.rejectionReason = reason;
    await auction.save();

    if (auction.seller) {
      await createNotification({
        userId: auction.seller._id,
        title: 'Auction Removed by Admin',
        message: `Your listing "${auction.title}" was removed by moderation. Reason: ${reason}`,
        type: 'listing_rejected',
        relatedAuction: auction._id
      });
    }

    return auction;
  }

  /**
   * Get seller's auctions
   */
  static async getSellerAuctions(sellerId, query = {}) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const filter = { seller: sellerId };
    if (query.status) {
      filter.status = query.status;
    }

    const [auctions, total] = await Promise.all([
      Auction.find(filter)
        .populate('category', 'name slug')
        .populate('winner', 'name username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Auction.countDocuments(filter)
    ]);

    return { auctions, total, page, limit };
  }

  /**
   * Get public auctions for a specific seller
   */
  static async getPublicSellerAuctions(sellerId, query = {}) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '12', 10);
    const skip = (page - 1) * limit;

    const filter = {
      seller: sellerId,
      status: { $in: ['active', 'approved', 'sold'] }
    };

    const [auctions, total] = await Promise.all([
      Auction.find(filter)
        .populate('category', 'name slug')
        .populate('seller', 'name username avatar rating')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Auction.countDocuments(filter)
    ]);

    return { auctions, total, page, limit };
  }
}
