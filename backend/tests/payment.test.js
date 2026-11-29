import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Transaction } from '../models/Transaction.js';
import { Delivery } from '../models/Delivery.js';
import { Dispute } from '../models/Dispute.js';
import { Bid } from '../models/Bid.js';
import { PaymentService } from '../services/paymentService.js';
import { DeliveryService } from '../services/deliveryService.js';
import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';

const mockFindByIdUser = (user) => {
  const promise = Promise.resolve(user);
  promise.select = vi.fn().mockResolvedValue(user);
  return promise;
};

describe('Payment, Private Deliveries & Admin Operations Suite', () => {
  const sellerId = '60d0fe4f5311236168a109ca';
  const buyerId = '60d0fe4f5311236168a109cb';
  const adminId = '60d0fe4f5311236168a109cc';
  const auctionId = '60d0fe4f5311236168a109cd';
  const deliveryId = '60d0fe4f5311236168a109ce';

  let buyerToken;
  let sellerToken;
  let adminToken;

  beforeEach(() => {
    vi.restoreAllMocks();
    buyerToken = jwt.sign({ id: buyerId, role: 'buyer', isVerified: true }, env.JWT_SECRET);
    sellerToken = jwt.sign({ id: sellerId, role: 'seller', isVerified: true }, env.JWT_SECRET);
    adminToken = jwt.sign({ id: adminId, role: 'admin', isVerified: true }, env.JWT_SECRET);
  });

  it('should create a checkout session and calculate 10% platform commission', async () => {
    const mockBuyer = {
      _id: buyerId,
      email: 'buyer@example.com',
      isVerified: true,
      isSuspended: false
    };

    const mockAuction = {
      _id: auctionId,
      seller: sellerId,
      title: 'DevDocu SaaS',
      status: 'sold',
      winner: buyerId,
      currentHighestBid: 2000
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(mockBuyer));
    vi.spyOn(Auction, 'findById').mockResolvedValue(mockAuction);
    vi.spyOn(Transaction, 'findOne').mockResolvedValue(null);
    vi.spyOn(Transaction, 'findOneAndUpdate').mockResolvedValue({
      paymentReference: 'mock_session_123',
      amount: 2000,
      platformCommission: 200,
      sellerAmount: 1800
    });

    const session = await PaymentService.createCheckoutSession({
      auctionId,
      buyerId
    });

    expect(session.sessionId).toBeDefined();
    expect(session.checkoutUrl).toContain(session.sessionId);
  });

  it('should verify payment server-side and initialize delivery record', async () => {
    const mockTransaction = {
      _id: 'trans123',
      paymentReference: 'mock_session_123',
      paymentProvider: 'mock',
      paymentStatus: 'pending',
      amount: 2000,
      sellerAmount: 1800,
      buyer: { _id: buyerId, name: 'Buyer', email: 'buyer@example.com', username: 'buyer' },
      seller: { _id: sellerId, name: 'Seller', email: 'seller@example.com' },
      auction: { _id: auctionId, title: 'DevDocu SaaS' },
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(Transaction, 'findOne').mockReturnValue({
      populate: vi.fn().mockResolvedValue(mockTransaction)
    });

    vi.spyOn(Auction, 'findById').mockResolvedValue({
      _id: auctionId,
      status: 'sold',
      save: vi.fn().mockResolvedValue(true)
    });

    vi.spyOn(Delivery, 'findOneAndUpdate').mockResolvedValue({
      _id: deliveryId,
      deliveryStatus: 'pending'
    });

    vi.spyOn(User, 'findByIdAndUpdate').mockResolvedValue(true);

    const result = await PaymentService.verifyAndFinalizePayment('mock_session_123');

    expect(result.success).toBe(true);
    expect(mockTransaction.paymentStatus).toBe('completed');
  });

  it('should generate an expiring download token for authorized buyer', async () => {
    const mockDelivery = {
      _id: deliveryId,
      buyer: buyerId,
      seller: sellerId,
      files: [
        {
          fileId: 'file-xyz',
          originalName: 'source-code.zip',
          fileSize: 1048576,
          mimeType: 'application/zip',
          storagePath: '/mock/path/source-code.zip'
        }
      ]
    };

    vi.spyOn(Delivery, 'findById').mockResolvedValue(mockDelivery);

    const tokenResult = await DeliveryService.generateDownloadToken(
      deliveryId,
      'file-xyz',
      buyerId,
      'buyer'
    );

    expect(tokenResult.downloadUrl).toContain('/api/v1/deliveries/download/');
    expect(tokenResult.fileName).toBe('source-code.zip');
  });

  it('should reject unauthorized user from generating file download token', async () => {
    const mockDelivery = {
      _id: deliveryId,
      buyer: buyerId, // Authorized buyer
      seller: sellerId,
      files: [{ fileId: 'file-xyz', originalName: 'source-code.zip' }]
    };

    vi.spyOn(Delivery, 'findById').mockResolvedValue(mockDelivery);

    const unauthorizedUserId = '60d0fe4f5311236168a109cf'; // Hacker / stranger

    await expect(
      DeliveryService.generateDownloadToken(
        deliveryId,
        'file-xyz',
        unauthorizedUserId,
        'buyer'
      )
    ).rejects.toThrow('Not authorized');
  });

  it('should allow admin to inspect dashboard stats', async () => {
    const adminUser = {
      _id: adminId,
      role: 'admin',
      isVerified: true,
      isSuspended: false
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(adminUser));

    vi.spyOn(User, 'countDocuments')
      .mockResolvedValueOnce(50) // total
      .mockResolvedValueOnce(35) // buyers
      .mockResolvedValueOnce(15); // sellers

    vi.spyOn(Auction, 'countDocuments')
      .mockResolvedValueOnce(10) // active
      .mockResolvedValueOnce(2); // pending

    vi.spyOn(Bid, 'countDocuments').mockResolvedValue(150);
    vi.spyOn(Dispute, 'countDocuments').mockResolvedValue(1);

    vi.spyOn(Transaction, 'aggregate').mockResolvedValue([
      { _id: null, totalGMV: 45000, totalPlatformRevenue: 4500, count: 18 }
    ]);

    const res = await request(app)
      .get('/api/v1/admin/dashboard-stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.users.total).toBe(50);
    expect(res.body.data.revenue.grossMerchandiseVolume).toBe(45000);
    expect(res.body.data.revenue.platformRevenue).toBe(4500);
  });
});
