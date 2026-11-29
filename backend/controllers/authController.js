import { AuthService } from '../services/authService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import { logAuditEvent } from '../services/auditService.js';

// Cookie options for secure JWT storage
const getCookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: maxAgeMs
});

export const register = catchAsync(async (req, res) => {
  const result = await AuthService.register(req.body);
  await logAuditEvent({
    userId: result.userId,
    action: 'USER_REGISTER',
    resource: 'User',
    resourceId: result.userId.toString(),
    req
  });
  return sendCreated(res, result.message, {
    userId: result.userId,
    email: result.email,
    username: result.username,
    role: result.role,
    isVerified: result.isVerified
  });
});

export const verifyOtp = catchAsync(async (req, res) => {
  const result = await AuthService.verifyEmailOtp(req.body);

  if (result.accessToken) {
    res.cookie('accessToken', result.accessToken, getCookieOptions(15 * 60 * 1000));
    res.cookie('refreshToken', result.refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));
  }

  await logAuditEvent({
    userId: result.user?.id,
    action: 'USER_VERIFY_EMAIL',
    resource: 'User',
    resourceId: result.user?.id?.toString(),
    req
  });

  return sendSuccess(res, 'Email verified successfully', result);
});

export const resendOtp = catchAsync(async (req, res) => {
  const result = await AuthService.resendOtp(req.body);
  return sendSuccess(res, result.message);
});

export const login = catchAsync(async (req, res) => {
  const result = await AuthService.login(req.body);

  res.cookie('accessToken', result.accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', result.refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));

  await logAuditEvent({
    userId: result.user.id,
    action: 'USER_LOGIN',
    resource: 'User',
    resourceId: result.user.id.toString(),
    req
  });

  return sendSuccess(res, 'Logged in successfully', result);
});

export const refreshToken = catchAsync(async (req, res) => {
  const incomingToken = req.body.refreshToken || req.cookies?.refreshToken;
  const tokens = await AuthService.refreshToken(incomingToken);

  res.cookie('accessToken', tokens.accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', tokens.refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));

  return sendSuccess(res, 'Token refreshed successfully', tokens);
});

export const logout = catchAsync(async (req, res) => {
  const token = req.body?.refreshToken || req.cookies?.refreshToken;
  await AuthService.logout(req.user?._id, token);

  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  if (req.user) {
    await logAuditEvent({
      userId: req.user._id,
      action: 'USER_LOGOUT',
      resource: 'User',
      resourceId: req.user._id.toString(),
      req
    });
  }

  return sendSuccess(res, 'Logged out successfully');
});

export const forgotPassword = catchAsync(async (req, res) => {
  const result = await AuthService.forgotPassword(req.body.email);
  return sendSuccess(res, result.message);
});

export const resetPassword = catchAsync(async (req, res) => {
  const result = await AuthService.resetPassword(req.body);
  return sendSuccess(res, result.message);
});

export const changePassword = catchAsync(async (req, res) => {
  const result = await AuthService.changePassword({
    userId: req.user._id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'USER_CHANGE_PASSWORD',
    resource: 'User',
    resourceId: req.user._id.toString(),
    req
  });

  return sendSuccess(res, result.message);
});

export const getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  return sendSuccess(res, 'User profile retrieved', user);
});

export const updateMe = catchAsync(async (req, res) => {
  const allowedUpdates = ['name', 'bio', 'country', 'sellerProfile'];
  const user = await User.findById(req.user._id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'sellerProfile') {
        user.sellerProfile = { ...user.sellerProfile.toObject(), ...req.body.sellerProfile };
      } else {
        user[field] = req.body[field];
      }
    }
  });

  if (req.file) {
    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'bidme/avatars');
    user.avatar = {
      url: uploadResult.url,
      publicId: uploadResult.publicId
    };
  }

  await user.save();

  return sendSuccess(res, 'Profile updated successfully', user);
});
