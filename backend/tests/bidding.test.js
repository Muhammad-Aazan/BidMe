import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Bid } from '../models/Bid.js';
import { BiddingService } from '../services/biddingService.js';
import { checkAndEndExpiredAuctions } from '../services/schedulerService.js';
import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';

const mockFindByIdUser = (user) => {
  const promise = Promise.resolve(user);
  promise.select = vi.fn().mockResolvedValue(user);
  return promise;
};

describe('Real-Time Bidding Engine & Scheduler Suite', () => {
  const sellerId = '60d0fe4f5311236168a109ca';
  const buyerId = '60d0fe4f5311236168a109cb';
  const auctionId = '60d0fe4f5311236168a109cc';

  let buyerToken;
  let sellerToken;

  beforeEach(() => {
    vi.restoreAllMocks();
    buyerToken = jwt.sign({ id: buyerId, role: 'buyer', isVerified: true }, env.JWT_SECRET);
    sellerToken = jwt.sign({ id: sellerId, role: 'seller', isVerified: true }, env.JWT_SECRET);
  });

  it('should accept valid bid meeting starting price and update highest bid', async () => {
    const mockBuyer = {
      _id: buyerId,
      name: 'Buyer Alpha',
      username: 'buyeralpha',
      role: 'buyer',
      isVerified: true,
      isSuspended: false
    };

    const mockAuction = {
      _id: auctionId,
      seller: sellerId,
      title: 'Fitness Tracker App',
      status: 'active',
      startingPrice: 500,
      currentHighestBid: 0,
      minimumBidIncrement: 50,
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(Date.now() + 3600000),
      totalBids: 0
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(mockBuyer));
    vi.spyOn(Auction, 'findById').mockResolvedValue(mockAuction);

    vi.spyOn(Auction, 'findOneAndUpdate').mockResolvedValue({
      ...mockAuction,
      currentHighestBid: 500,
      totalBids: 1
    });

    vi.spyOn(Bid, 'findOne').mockReturnValue({
      populate: vi.fn().mockResolvedValue(null)
    });

    vi.spyOn(Bid, 'create').mockResolvedValue({
      _id: 'bid123',
      auction: auctionId,
      bidder: buyerId,
      amount: 500,
      status: 'winning'
    });

    vi.spyOn(Bid, 'findById').mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: 'bid123',
        amount: 500,
        status: 'winning',
        timestamp: new Date(),
        bidder: { _id: buyerId, name: 'Buyer Alpha', username: 'buyeralpha' }
      })
    });

    const result = await BiddingService.placeBid({
      auctionId,
      bidderId: buyerId,
      amount: 500
    });

    expect(result.bid.amount).toBe(500);
    expect(result.auction.currentHighestBid).toBe(500);
    expect(result.auction.totalBids).toBe(1);
  });

  it('should reject a bid lower than minimum increment', async () => {
    const mockBuyer = {
      _id: buyerId,
      isVerified: true,
      isSuspended: false
    };

    const mockAuction = {
      _id: auctionId,
      seller: sellerId,
      status: 'active',
      startingPrice: 500,
      currentHighestBid: 500,
      minimumBidIncrement: 50, // Next bid must be >= 550
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(Date.now() + 3600000)
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(mockBuyer));
    vi.spyOn(Auction, 'findById').mockResolvedValue(mockAuction);

    // Attempt to bid 520 (which is < 550)
    await expect(
      BiddingService.placeBid({
        auctionId,
        bidderId: buyerId,
        amount: 520
      })
    ).rejects.toThrow('at least $550');
  });

  it('should prevent seller from bidding on their own auction', async () => {
    const mockSeller = {
      _id: sellerId,
      isVerified: true,
      isSuspended: false
    };

    const mockAuction = {
      _id: auctionId,
      seller: sellerId, // same as bidder!
      status: 'active',
      startingPrice: 500,
      currentHighestBid: 0,
      minimumBidIncrement: 50,
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(Date.now() + 3600000)
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(mockSeller));
    vi.spyOn(Auction, 'findById').mockResolvedValue(mockAuction);

    await expect(
      BiddingService.placeBid({
        auctionId,
        bidderId: sellerId,
        amount: 500
      })
    ).rejects.toThrow('Sellers are not allowed to bid on their own auctions');
  });

  it('should trigger anti-sniping extension when bid arrives in final 30 seconds', async () => {
    const mockBuyer = {
      _id: buyerId,
      isVerified: true,
      isSuspended: false
    };

    // Auction ends in 15 seconds
    const endingSoon = new Date(Date.now() + 15 * 1000);
    const mockAuction = {
      _id: auctionId,
      seller: sellerId,
      status: 'active',
      startingPrice: 500,
      currentHighestBid: 0,
      minimumBidIncrement: 50,
      startTime: new Date(Date.now() - 3600000),
      endTime: endingSoon,
      extensionCount: 0
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(mockBuyer));
    vi.spyOn(Auction, 'findById').mockResolvedValue(mockAuction);

    const extendedEndTime = new Date(endingSoon.getTime() + 30000);
    vi.spyOn(Auction, 'findOneAndUpdate').mockResolvedValue({
      ...mockAuction,
      currentHighestBid: 500,
      totalBids: 1,
      endTime: extendedEndTime,
      extensionCount: 1
    });

    vi.spyOn(Bid, 'findOne').mockReturnValue({
      populate: vi.fn().mockResolvedValue(null)
    });

    vi.spyOn(Bid, 'create').mockResolvedValue({
      _id: 'bid123',
      amount: 500
    });

    vi.spyOn(Bid, 'findById').mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: 'bid123',
        amount: 500,
        bidder: { _id: buyerId, name: 'Buyer' }
      })
    });

    const result = await BiddingService.placeBid({
      auctionId,
      bidderId: buyerId,
      amount: 500
    });

    expect(result.auction.isExtended).toBe(true);
    expect(result.auction.endTime).toEqual(extendedEndTime);
  });

  it('should end expired auction, verify reserve price and identify winner in scheduler', async () => {
    const winningBuyer = {
      _id: buyerId,
      name: 'Winner Buyer',
      username: 'winner',
      email: 'winner@example.com'
    };

    const expiredAuction = {
      _id: auctionId,
      title: 'VoiceFlow Desktop AI',
      seller: { _id: sellerId, email: 'seller@example.com' },
      status: 'active',
      currentHighestBid: 1200,
      reservePrice: 1000, // Reserve price met
      endTime: new Date(Date.now() - 5000),
      winner: null,
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(Auction, 'find').mockReturnValue({
      populate: vi.fn().mockResolvedValue([expiredAuction])
    });

    const mockWinningBid = {
      _id: 'winningBidId',
      bidder: winningBuyer,
      status: 'winning',
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(Bid, 'findOne').mockReturnValue({
      populate: vi.fn().mockResolvedValue(mockWinningBid)
    });

    await checkAndEndExpiredAuctions();

    expect(expiredAuction.status).toBe('sold');
    expect(expiredAuction.winner).toEqual(buyerId);
    expect(mockWinningBid.status).toBe('won');
  });
});
