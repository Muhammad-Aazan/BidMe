import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { generateOtp, getOtpExpiry } from '../utils/otp.js';
import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';

const mockFindByIdUser = (user) => {
  const promise = Promise.resolve(user);
  promise.select = vi.fn().mockResolvedValue(user);
  return promise;
};

describe('Authentication & Authorization Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should generate a 6-digit numeric OTP and future expiry date', () => {
    const otp = generateOtp(6);
    expect(otp).toHaveLength(6);
    expect(/^\d+$/.test(otp)).toBe(true);

    const expiry = getOtpExpiry(10);
    expect(expiry.getTime()).toBeGreaterThan(Date.now());
  });

  it('should register a new user successfully and send OTP', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    vi.spyOn(User, 'create').mockResolvedValue({
      _id: '60d0fe4f5311236168a109ca',
      name: 'Alex Developer',
      username: 'alexdev',
      email: 'alex@example.com',
      role: 'seller',
      isVerified: false,
      country: 'US',
      emailOtp: { code: '123456', expiresAt: new Date(Date.now() + 600000) }
    });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Alex Developer',
        username: 'alexdev',
        email: 'alex@example.com',
        password: 'Password123!',
        role: 'seller'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe('alex@example.com');
  });

  it('should reject registration if email is already registered', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue({ _id: '1', email: 'existing@example.com' });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Existing User',
        username: 'existinguser',
        email: 'existing@example.com',
        password: 'Password123!'
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('already registered');
  });

  it('should verify OTP and return access token', async () => {
    const mockUser = {
      _id: '60d0fe4f5311236168a109ca',
      name: 'Alex Developer',
      username: 'alexdev',
      email: 'alex@example.com',
      role: 'seller',
      isVerified: false,
      emailOtp: { code: '654321', expiresAt: new Date(Date.now() + 300000) },
      refreshTokens: [],
      generateAccessToken: () => 'mock_access_token_jwt',
      generateRefreshToken: () => jwt.sign({ id: '60d0fe4f5311236168a109ca' }, env.JWT_REFRESH_SECRET),
      save: vi.fn().mockResolvedValue(true)
    };

    vi.spyOn(User, 'findOne').mockResolvedValue(mockUser);

    const res = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({
        email: 'alex@example.com',
        otp: '654321'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBe('mock_access_token_jwt');
    expect(mockUser.isVerified).toBe(true);
  });

  it('should reject verification with incorrect OTP code', async () => {
    const mockUser = {
      _id: '60d0fe4f5311236168a109ca',
      email: 'alex@example.com',
      isVerified: false,
      emailOtp: { code: '654321', expiresAt: new Date(Date.now() + 300000) }
    };

    vi.spyOn(User, 'findOne').mockResolvedValue(mockUser);

    const res = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({
        email: 'alex@example.com',
        otp: '000000'
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid verification code');
  });

  it('should reject access to protected routes without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Authentication required');
  });

  it('should reject suspended user even with valid token', async () => {
    const suspendedUser = {
      _id: '60d0fe4f5311236168a109ca',
      email: 'suspended@example.com',
      isSuspended: true,
      suspensionReason: 'Terms violation'
    };

    vi.spyOn(User, 'findById').mockImplementation(() => mockFindByIdUser(suspendedUser));

    const token = jwt.sign({ id: suspendedUser._id }, env.JWT_SECRET);

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.message).toContain('suspended');
  });
});
