import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Auction } from '../models/Auction.js';
import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';

const mockFindByIdUser = (user) => {
  const promise = Promise.resolve(user);
  promise.select = vi.fn().mockResolvedValue(user);
  return promise;
};

describe('Auction Management Suite', () => {
  let sellerToken;
  let adminToken;
  const sellerId = '60d0fe4f5311236168a109ca';
  const adminId = '60d0fe4f5311236168a109cb';
  const categoryId = '60d0fe4f5311236168a109cc';

  beforeEach(() => {
    vi.restoreAllMocks();
    sellerToken = jwt.sign({ id: sellerId, role: 'seller', isVerified: true }, env.JWT_SECRET);
    adminToken = jwt.sign({ id: adminId, role: 'admin', isVerified: true }, env.JWT_SECRET);
  });

  it('should allow verified seller to create a draft auction', async () => {
    const verifiedSeller = {
      _id: sellerId,
      name: 'Seller Alex',
      email: 'alex@example.com',
      role: 'seller',
      isVerified: true,
      isSuspended: false
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(verifiedSeller));

    vi.spyOn(Category, 'findById').mockResolvedValue({
      _id: categoryId,
      name: 'SaaS Applications',
      isActive: true
    });

    vi.spyOn(Auction, 'create').mockResolvedValue({
      _id: '60d0fe4f5311236168a109cd',
      seller: sellerId,
      title: 'DevDocu Automated Documentation Generator',
      slug: 'devdocu-automated-documentation-generator',
      description: 'Comprehensive developer portal documentation generator.',
      category: categoryId,
      softwareType: 'saas_application',
      sellingModel: 'source_code_transfer',
      startingPrice: 1500,
      status: 'draft'
    });

    const res = await request(app)
      .post('/api/v1/auctions')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        title: 'DevDocu Automated Documentation Generator',
        description: 'Comprehensive developer portal documentation generator with Next.js and Rust.',
        category: categoryId,
        technologies: ['Next.js', 'Rust'],
        softwareType: 'saas_application',
        sellingModel: 'source_code_transfer',
        deliveryType: 'instant_download',
        startingPrice: 1500,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 86400000).toISOString()
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBe('devdocu-automated-documentation-generator');
  });

  it('should reject auction creation if seller is not verified', async () => {
    const unverifiedSeller = {
      _id: sellerId,
      isVerified: false,
      isSuspended: false
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(unverifiedSeller));

    const res = await request(app)
      .post('/api/v1/auctions')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        title: 'Unverified Test Listing',
        description: 'Testing unverified seller rejection.',
        category: categoryId,
        technologies: ['Node.js'],
        softwareType: 'saas_application',
        sellingModel: 'source_code_transfer',
        deliveryType: 'instant_download',
        startingPrice: 500,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 86400000).toISOString()
      });

    expect(res.status).toBe(403);
    expect(res.body.message).toContain('verify your email');
  });

  it('should allow admin to approve a submitted auction', async () => {
    const adminUser = {
      _id: adminId,
      role: 'admin',
      isVerified: true,
      isSuspended: false
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(adminUser));

    const mockAuction = {
      _id: '60d0fe4f5311236168a109cd',
      title: 'Pending Review Tool',
      startTime: new Date(Date.now() - 1000),
      endTime: new Date(Date.now() + 86400000),
      status: 'pending_approval',
      seller: { _id: sellerId, email: 'seller@example.com', name: 'Seller' },
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(Auction, 'findById').mockReturnValue({
      populate: vi.fn().mockResolvedValue(mockAuction)
    });

    const res = await request(app)
      .patch(`/api/v1/admin/auctions/${mockAuction._id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(mockAuction.status).toBe('active');
  });

  it('should allow admin to reject auction with feedback reason', async () => {
    const adminUser = {
      _id: adminId,
      role: 'admin',
      isVerified: true,
      isSuspended: false
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(adminUser));

    const mockAuction = {
      _id: '60d0fe4f5311236168a109cd',
      title: 'Incomplete Listing',
      status: 'pending_approval',
      seller: { _id: sellerId, email: 'seller@example.com', name: 'Seller' },
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(Auction, 'findById').mockReturnValue({
      populate: vi.fn().mockResolvedValue(mockAuction)
    });

    const res = await request(app)
      .patch(`/api/v1/admin/auctions/${mockAuction._id}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Missing demo video and documentation' });

    expect(res.status).toBe(200);
    expect(mockAuction.status).toBe('draft');
    expect(mockAuction.rejectionReason).toBe('Missing demo video and documentation');
  });
});
