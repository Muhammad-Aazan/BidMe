import { AuctionService } from '../services/auctionService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/apiResponse.js';
import { logAuditEvent } from '../services/auditService.js';

export const createAuction = catchAsync(async (req, res) => {
  const files = {
    images: req.files?.images || [],
    demoVideo: req.files?.demoVideo || []
  };

  const auction = await AuctionService.createAuction(req.user._id, req.body, files);

  await logAuditEvent({
    userId: req.user._id,
    action: 'CREATE_AUCTION',
    resource: 'Auction',
    resourceId: auction._id.toString(),
    req
  });

  return sendCreated(res, 'Auction listing created successfully', auction);
});

export const updateAuction = catchAsync(async (req, res) => {
  const files = {
    images: req.files?.images || [],
    demoVideo: req.files?.demoVideo || []
  };

  const auction = await AuctionService.updateAuction(
    req.params.id,
    req.user._id,
    req.user.role,
    req.body,
    files
  );

  return sendSuccess(res, 'Auction updated successfully', auction);
});

export const deleteAuction = catchAsync(async (req, res) => {
  const result = await AuctionService.deleteAuction(req.params.id, req.user._id, req.user.role);
  return sendSuccess(res, result.message);
});

export const submitForApproval = catchAsync(async (req, res) => {
  const auction = await AuctionService.submitForApproval(req.params.id, req.user._id);
  return sendSuccess(res, 'Auction submitted for admin review', auction);
});

export const getAllAuctions = catchAsync(async (req, res) => {
  const { auctions, total, page, limit } = await AuctionService.getAllAuctions(req.query);
  return sendPaginated(res, 'Auctions retrieved successfully', auctions, page, limit, total);
});

export const getAuction = catchAsync(async (req, res) => {
  const result = await AuctionService.getAuctionByIdOrSlug(req.params.idOrSlug);
  return sendSuccess(res, 'Auction details retrieved', result);
});

export const getFeaturedAuctions = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit || '6', 10);
  const auctions = await AuctionService.getFeaturedAuctions(limit);
  return sendSuccess(res, 'Featured auctions retrieved', auctions);
});

export const getActiveAuctions = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit || '12', 10);
  const auctions = await AuctionService.getActiveAuctions(limit);
  return sendSuccess(res, 'Active auctions retrieved', auctions);
});

export const getPublicSellerAuctions = catchAsync(async (req, res) => {
  const { auctions, total, page, limit } = await AuctionService.getPublicSellerAuctions(
    req.params.sellerId,
    req.query
  );
  return sendPaginated(res, 'Seller public auctions retrieved', auctions, page, limit, total);
});

export const removeAuctionImage = catchAsync(async (req, res) => {
  const auction = await AuctionService.removeAuctionImage(
    req.params.id,
    req.params.imageId,
    req.user._id,
    req.user.role
  );
  return sendSuccess(res, 'Auction image removed successfully', auction);
});

export const reportAuction = catchAsync(async (req, res) => {
  const report = await AuctionService.reportAuction(req.params.id, req.user._id, req.body);

  await logAuditEvent({
    userId: req.user._id,
    action: 'REPORT_AUCTION',
    resource: 'Report',
    resourceId: report._id.toString(),
    details: { auctionId: req.params.id, reason: req.body.reason },
    req
  });

  return sendCreated(res, 'Auction reported for admin review', report);
});

export const getEndingSoonAuctions = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit || '8', 10);
  const auctions = await AuctionService.getEndingSoonAuctions(limit);
  return sendSuccess(res, 'Ending soon auctions retrieved', auctions);
});

export const getUpcomingAuctions = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit || '8', 10);
  const auctions = await AuctionService.getUpcomingAuctions(limit);
  return sendSuccess(res, 'Upcoming auctions retrieved', auctions);
});

export const getMySellerAuctions = catchAsync(async (req, res) => {
  const { auctions, total, page, limit } = await AuctionService.getSellerAuctions(
    req.user._id,
    req.query
  );
  return sendPaginated(res, 'Seller auctions retrieved', auctions, page, limit, total);
});
