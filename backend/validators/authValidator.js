import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and dashes'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    role: z.enum(['buyer', 'seller']).optional().default('buyer'),
    country: z.string().optional()
  })
});

export const loginSchema = z.object({
  body: z.object({
    emailOrUsername: z.string().min(1, 'Email or username is required'),
    password: z.string().min(1, 'Password is required')
  })
});

export const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required'),
    otp: z.string().length(6, 'OTP must be exactly 6 digits')
  })
});

export const resendOtpSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required')
  })
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required')
  })
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required'),
    otp: z.string().length(6, 'OTP must be exactly 6 digits'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
  })
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
  })
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    bio: z.string().max(500).optional(),
    country: z.string().optional(),
    sellerProfile: z
      .object({
        companyName: z.string().optional(),
        website: z.string().url('Invalid URL').optional().or(z.literal('')),
        bio: z.string().optional(),
        githubUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
        linkedinUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
        payoutDetails: z
          .object({
            stripeAccountId: z.string().optional(),
            paypalEmail: z.string().email().optional().or(z.literal('')),
            bankAccount: z.string().optional()
          })
          .optional()
      })
      .optional()
  })
});
