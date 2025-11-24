import { z } from 'zod';

// Authentication schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(100, 'Display name must be at most 100 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

// User update schemas
export const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(100).optional(),
  avatarUrl: z.string().url().nullable().optional(),
  preferredCurrency: z.string().length(3).optional(),
  timezone: z.string().optional(),
});

export const updatePrivacySettingsSchema = z.object({
  privacySettings: z
    .object({
      profileVisibility: z.enum(['public', 'friends', 'private']).optional(),
      showPlaytime: z.boolean().optional(),
      showSpending: z.boolean().optional(),
      showAchievements: z.boolean().optional(),
    })
    .optional(),
  notificationPreferences: z
    .object({
      syncFailures: z.boolean().optional(),
      achievements: z.boolean().optional(),
      milestones: z.boolean().optional(),
      friendActivity: z.boolean().optional(),
    })
    .optional(),
});

/**
 * Validate request body against a schema
 */
export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}
