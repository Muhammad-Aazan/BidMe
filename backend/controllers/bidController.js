import { BiddingService } from '../services/biddingService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendCreated, sendPaginated } from '../utils/apiResponse.js';
import { logAuditEvent } from '../services/auditService.js';

export const placeBid = catchAsync(async (req, res) => {
  const ipAddress = req.ip || req.headers['x-forwarded-for'] || '';
  const result = await BiddingService.placeBid({
    auctionId: req.body.auctionId,
    bidderId: req.user._id,
    amount: req.body.amount,
    ipAddress
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'PLACE_BID',
    resource: 'Auction',
    resourceId: req.body.auctionId,
    details: { amount: req.body.amount },
    req
  });

  return sendCreated(res, 'Bid placed successfully', result);
});

export const getAuctionBids = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '20', 10);

  const { bids, total } = await BiddingService.getAuctionBids(req.params.auctionId, page, limit);

  return sendPaginated(res, 'Auction bid history retrieved', bids, page, limit, total);
});
