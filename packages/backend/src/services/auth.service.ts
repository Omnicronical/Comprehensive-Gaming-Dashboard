import db from '../db/connection';
import { hashPassword, comparePassword, generateToken } from '../utils/crypto';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt';
import { generateUUID } from '../utils/uuid';
import { User } from '../types/entities';
import { RegisterRequest, LoginRequest, AuthResponse } from '../types/dtos';

/**
 * Register a new user
 */
export async function registerUser(data: RegisterRequest): Promise<AuthResponse> {
  // Check if user already exists
  const existingUser = await db('users').where({ email: data.email }).first();

  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(data.password);

  // Create user
  const userId = generateUUID();
  await db('users').insert({
    id: userId,
    email: data.email,
    password_hash: passwordHash,
    display_name: data.displayName,
    preferred_currency: 'USD',
    timezone: 'UTC',
    privacy_settings: JSON.stringify({
      profileVisibility: 'public',
      showPlaytime: true,
      showSpending: true,
      showAchievements: true,
    }),
    notification_preferences: JSON.stringify({
      syncFailures: true,
      achievements: true,
      milestones: true,
      friendActivity: false,
    }),
  });

  const user = await db('users').where({ id: userId }).first();

  // Generate tokens
  const tokens = generateTokenPair({
    userId: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      avatarUrl: user.avatar_url,
    },
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

/**
 * Login user
 */
export async function loginUser(data: LoginRequest): Promise<AuthResponse> {
  // Find user
  const user = await db('users').where({ email: data.email }).first();

  if (!user) {
    // Don't reveal whether email exists
    throw new Error('Invalid credentials');
  }

  // Verify password
  const isValidPassword = await comparePassword(data.password, user.password_hash);

  if (!isValidPassword) {
    throw new Error('Invalid credentials');
  }

  // Generate tokens
  const tokens = generateTokenPair({
    userId: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      avatarUrl: user.avatar_url,
    },
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(refreshToken: string): Promise<AuthResponse> {
  // Verify refresh token
  const payload = verifyRefreshToken(refreshToken);

  // Get user
  const user = await db('users').where({ id: payload.userId }).first();

  if (!user) {
    throw new Error('User not found');
  }

  // Generate new tokens
  const tokens = generateTokenPair({
    userId: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      avatarUrl: user.avatar_url,
    },
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  const user = await db('users').where({ id: userId }).first();

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    passwordHash: user.password_hash,
    displayName: user.display_name,
    avatarUrl: user.avatar_url,
    preferredCurrency: user.preferred_currency,
    timezone: user.timezone,
    privacySettings:
      typeof user.privacy_settings === 'string'
        ? JSON.parse(user.privacy_settings)
        : user.privacy_settings,
    notificationPreferences:
      typeof user.notification_preferences === 'string'
        ? JSON.parse(user.notification_preferences)
        : user.notification_preferences,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

// Password reset token storage (in production, use Redis or database)
const passwordResetTokens = new Map<string, { userId: string; expiresAt: Date }>();

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string): Promise<string> {
  const user = await db('users').where({ email }).first();

  if (!user) {
    // Don't reveal whether email exists
    return 'If the email exists, a reset link has been sent';
  }

  // Generate reset token
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Store token
  passwordResetTokens.set(token, {
    userId: user.id,
    expiresAt,
  });

  // In production, send email with reset link
  console.log(`Password reset token for ${email}: ${token}`);
  console.log(`Reset link: ${process.env.FRONTEND_URL}/reset-password?token=${token}`);

  return 'If the email exists, a reset link has been sent';
}

/**
 * Confirm password reset
 */
export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  const resetData = passwordResetTokens.get(token);

  if (!resetData) {
    throw new Error('Invalid or expired reset token');
  }

  if (resetData.expiresAt < new Date()) {
    passwordResetTokens.delete(token);
    throw new Error('Invalid or expired reset token');
  }

  // Hash new password
  const passwordHash = await hashPassword(newPassword);

  // Update user password
  await db('users').where({ id: resetData.userId }).update({
    password_hash: passwordHash,
    updated_at: db.fn.now(),
  });

  // Delete used token
  passwordResetTokens.delete(token);
}
