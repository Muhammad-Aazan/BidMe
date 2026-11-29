import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Auction } from '../models/Auction.js';
import { Review } from '../models/Review.js';
import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';

const mockFindByIdUser = (user) => {
  const promise = Promise.resolve(user);
  promise.select = vi.fn().mockResolvedValue(user);
  return promise;
};

describe('User Profiles & Seller Role Suite', () => {
  let buyerToken;
  const buyerId = '60d0fe4f5311236168a109ca';
  const sellerId = '60d0fe4f5311236168a109cb';

  beforeEach(() => {
    vi.restoreAllMocks();
    buyerToken = jwt.sign({ id: buyerId, role: 'buyer', isVerified: true }, env.JWT_SECRET);
  });

  it('should retrieve a public user profile by username or id', async () => {
    const mockUser = {
      _id: sellerId,
      name: 'Sarah Connor',
      username: 'sarahdev',
      avatar: { url: 'https://cloudinary.com/avatar.jpg' },
      bio: 'Fullstack AI SaaS Builder',
      country: 'Canada',
      role: 'seller',
      rating: { average: 4.8, count: 12 },
      totalSales: 8,
      isVerified: true,
      isSuspended: false,
      createdAt: new Date()
    };

    const mockChainUser = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(mockUser)
    };
    vi.spyOn(User, 'findOne').mockReturnValue(mockChainUser);

    const mockChainAuctions = {
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: '60d0fe4f5311236168a109cc',
          title: 'AI Resume SaaS',
          slug: 'ai-resume-saas',
          currentHighestBid: 1500,
          status: 'active'
        }
      ])
    };
    vi.spyOn(Auction, 'find').mockReturnValue(mockChainAuctions);

    const mockChainReviews = {
      populate: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([])
    };
    vi.spyOn(Review, 'find').mockReturnValue(mockChainReviews);

    const res = await request(app).get(`/api/v1/users/${sellerId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.username).toBe('sarahdev');
    expect(res.body.data.recentAuctions).toHaveLength(1);
  });

  it('should reject profile request for suspended users', async () => {
    const suspendedUser = {
      _id: sellerId,
      name: 'Banned User',
      username: 'banneduser',
      isSuspended: true
    };

    const mockChain = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(suspendedUser)
    };
    vi.spyOn(User, 'findOne').mockReturnValue(mockChain);

    const res = await request(app).get(`/api/v1/users/banneduser`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should allow verified buyer to become a seller via /sellers/become-seller', async () => {
    const buyerDoc = {
      _id: buyerId,
      name: 'John Buyer',
      role: 'buyer',
      isVerified: true,
      isSuspended: false,
      sellerProfile: {},
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(buyerDoc));

    const res = await request(app)
      .post('/api/v1/sellers/become-seller')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        companyName: 'Acme Software Labs',
        website: 'https://acmesoftware.io'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(buyerDoc.role).toBe('seller');
    expect(buyerDoc.save).toHaveBeenCalled();
  });
});
