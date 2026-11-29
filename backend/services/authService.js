import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { generateOtp, getOtpExpiry } from '../utils/otp.js';
import { env } from '../config/env.js';
import { sendOtpEmail, sendPasswordResetEmail } from './emailService.js';
import { createNotification } from './notificationService.js';

export class AuthService {
  /**
   * Register a new user and dispatch email OTP
   */
  static async register({ name, username, email, password, role, country }) {
    // Check if email or username already taken
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      throw ApiError.conflict('Email is already registered');
    }

    const existingUsername = await User.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      throw ApiError.conflict('Username is already taken');
    }

    const otp = generateOtp(6);
    const otpExpiry = getOtpExpiry(10);

    const user = await User.create({
      name,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: role || 'buyer',
      country: country || '',
      isVerified: false,
      emailOtp: {
        code: otp,
        expiresAt: otpExpiry
      }
    });

    // Send OTP email
    await sendOtpEmail(user.email, user.name, otp);

    return {
      userId: user._id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      isVerified: user.isVerified,
      message: 'Registration successful. An OTP verification code has been sent to your email.'
    };
  }

  /**
   * Verify email OTP
   */
  static async verifyEmailOtp({ email, otp }) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw ApiError.notFound('User with this email not found');
    }

    if (user.isVerified) {
      return {
        isAlreadyVerified: true,
        message: 'Account is already verified. Please log in.'
      };
    }

    if (!user.emailOtp?.code || !user.emailOtp?.expiresAt) {
      throw ApiError.badRequest('No verification code requested or already used');
    }

    if (new Date() > new Date(user.emailOtp.expiresAt)) {
      throw ApiError.badRequest('Verification code has expired. Please request a new code.');
    }

    if (user.emailOtp.code !== otp.trim()) {
      throw ApiError.badRequest('Invalid verification code');
    }

    // Verify account and clear OTP
    user.isVerified = true;
    user.emailOtp = { code: null, expiresAt: null };

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Store refresh token
    const decodedRefresh = jwt.decode(refreshToken);
    const refreshExpiry = decodedRefresh?.exp
      ? new Date(decodedRefresh.exp * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    user.refreshTokens.push({
      token: refreshToken,
      expiresAt: refreshExpiry
    });

    await user.save();

    await createNotification({
      userId: user._id,
      title: 'Email Verified',
      message: 'Your BidMe account has been successfully verified! You can now participate in auctions.',
      type: 'verification'
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar
      },
      accessToken,
      refreshToken
    };
  }

  /**
   * Resend verification OTP
   */
  static async resendOtp({ email }) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw ApiError.notFound('User with this email not found');
    }

    if (user.isVerified) {
      throw ApiError.badRequest('Account is already verified');
    }

    const otp = generateOtp(6);
    user.emailOtp = {
      code: otp,
      expiresAt: getOtpExpiry(10)
    };
    await user.save();

    await sendOtpEmail(user.email, user.name, otp);

    return {
      message: 'A new verification code has been sent to your email.'
    };
  }

  /**
   * Authenticate user with password
   */
  static async login({ emailOrUsername, password }) {
    const query = emailOrUsername.includes('@')
      ? { email: emailOrUsername.toLowerCase() }
      : { username: emailOrUsername.toLowerCase() };

    const user = await User.findOne(query).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    if (user.isSuspended) {
      throw ApiError.forbidden(`Account is suspended. Reason: ${user.suspensionReason || 'Violation of policies'}`);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    const decoded = jwt.decode(refreshToken);
    const expiresAt = new Date(decoded.exp * 1000);

    // Keep active refresh tokens (filter out expired ones)
    const now = new Date();
    user.refreshTokens = user.refreshTokens.filter((t) => t.expiresAt > now);
    user.refreshTokens.push({ token: refreshToken, expiresAt });

    await user.save();

    return {
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        sellerProfile: user.sellerProfile
      },
      accessToken,
      refreshToken
    };
  }

  /**
   * Refresh JWT access token
   */
  static async refreshToken(incomingToken) {
    if (!incomingToken) {
      throw ApiError.unauthorized('Refresh token is required');
    }

    let decoded;
    try {
      decoded = jwt.verify(incomingToken, env.JWT_REFRESH_SECRET);
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    const user = await User.findById(decoded.id);
    if (!user || user.isSuspended) {
      throw ApiError.unauthorized('User not found or suspended');
    }

    // Verify token exists in user's saved tokens
    const savedToken = user.refreshTokens.find((t) => t.token === incomingToken);
    if (!savedToken || new Date() > new Date(savedToken.expiresAt)) {
      // Possible token reuse or expired
      user.refreshTokens = user.refreshTokens.filter((t) => t.token !== incomingToken);
      await user.save();
      throw ApiError.unauthorized('Refresh token has expired or been revoked');
    }

    // Rotate refresh token
    const newAccessToken = user.generateAccessToken();
    const newRefreshToken = user.generateRefreshToken();

    const decodedNew = jwt.decode(newRefreshToken);
    const expiresAt = new Date(decodedNew.exp * 1000);

    // Replace old token with new token
    user.refreshTokens = user.refreshTokens.filter((t) => t.token !== incomingToken);
    user.refreshTokens.push({ token: newRefreshToken, expiresAt });

    await user.save();

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  }

  /**
   * Logout user and invalidate refresh token
   */
  static async logout(userId, refreshToken) {
    if (userId) {
      const user = await User.findById(userId);
      if (user && refreshToken) {
        user.refreshTokens = user.refreshTokens.filter((t) => t.token !== refreshToken);
        await user.save();
      }
    }
    return { message: 'Logged out successfully' };
  }

  /**
   * Initiate forgot password flow
   */
  static async forgotPassword(email) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Do not reveal user enumeration, return standard success message
      return { message: 'If that email is registered, a password reset code has been sent.' };
    }

    const otp = generateOtp(6);
    user.passwordResetOtp = {
      code: otp,
      expiresAt: getOtpExpiry(10)
    };
    await user.save();

    await sendPasswordResetEmail(user.email, user.name, otp);

    return { message: 'If that email is registered, a password reset code has been sent.' };
  }

  /**
   * Reset password with OTP
   */
  static async resetPassword({ email, otp, newPassword }) {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw ApiError.badRequest('Invalid or expired password reset request');
    }

    if (!user.passwordResetOtp?.code || !user.passwordResetOtp?.expiresAt) {
      throw ApiError.badRequest('No password reset requested');
    }

    if (new Date() > new Date(user.passwordResetOtp.expiresAt)) {
      throw ApiError.badRequest('Password reset code has expired');
    }

    if (user.passwordResetOtp.code !== otp.trim()) {
      throw ApiError.badRequest('Invalid password reset code');
    }

    // Set new password (pre-save hook hashes it)
    user.password = newPassword;
    user.passwordResetOtp = { code: null, expiresAt: null };
    // Invalidate existing sessions
    user.refreshTokens = [];
    await user.save();

    return { message: 'Password has been successfully reset. Please log in with your new password.' };
  }

  /**
   * Change password for logged in user
   */
  static async changePassword({ userId, currentPassword, newPassword }) {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw ApiError.badRequest('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    return { message: 'Password updated successfully' };
  }
}
