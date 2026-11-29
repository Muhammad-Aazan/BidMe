import express from 'express';
import {
  register,
  verifyOtp,
  resendOtp,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
  updateMe
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import { uploadMedia } from '../middleware/upload.js';
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema
} from '../validators/authValidator.js';

const router = express.Router();

router.post('/register', authLimiter, validateRequest(registerSchema), register);
router.post('/verify-otp', authLimiter, validateRequest(verifyOtpSchema), verifyOtp);
router.post('/resend-otp', authLimiter, validateRequest(resendOtpSchema), resendOtp);
router.post('/login', authLimiter, validateRequest(loginSchema), login);
router.post('/refresh-token', refreshToken);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, validateRequest(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateRequest(resetPasswordSchema), resetPassword);

// Protected routes
router.use(protect);
router.post('/change-password', validateRequest(changePasswordSchema), changePassword);
router.get('/me', getMe);
router.patch('/profile', uploadMedia.single('avatar'), validateRequest(updateProfileSchema), updateMe);

export default router;
