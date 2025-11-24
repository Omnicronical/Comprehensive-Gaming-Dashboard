import db from '../db/connection';
import { PlatformAdapter } from './platform/PlatformAdapter';
import { SteamAdapter } from './platform/SteamAdapter';
import { generateUUID } from '../utils/uuid';
import { Platform, PlatformAccount } from '../types/entities';

// Platform adapter registry
const adapters = new Map<Platform, PlatformAdapter>();

/**
 * Register platform adapters
 */
function initializeAdapters() {
  adapters.set('steam', new SteamAdapter());
  // Other adapters will be added here
}

// Initialize on module load
initializeAdapters();

/**
 * Get adapter for a platform
 */
export function getAdapter(platform: Platform): PlatformAdapter {
  const adapter = adapters.get(platform);

  if (!adapter) {
    throw new Error(`No adapter found for platform: ${platform}`);
  }

  return adapter;
}

/**
 * Get OAuth authorization URL for a platform
 */
export function getPlatformAuthUrl(
  platform: Platform,
  redirectUri: string,
  state: string
): string {
  const adapter = getAdapter(platform);
  return adapter.getAuthUrl(redirectUri, state);
}

/**
 * Handle OAuth callback and link platform account
 */
export async function linkPlatformAccount(
  userId: string,
  platform: Platform,
  code: string,
  redirectUri: string
): Promise<PlatformAccount> {
  const adapter = getAdapter(platform);

  // Exchange code for tokens
  const tokens = await adapter.exchangeCode(code, redirectUri);

  // Fetch user profile to get platform user ID
  const profile = await adapter.fetchProfile(tokens);

  // Encrypt tokens
  const encryptedTokens = adapter.encryptTokenSet(tokens);

  // Check if account already linked
  const existing = await db('platform_accounts')
    .where({ user_id: userId, platform })
    .first();

  if (existing) {
    // Update existing account
    const [updated] = await db('platform_accounts')
      .where({ id: existing.id })
      .update({
        platform_user_id: profile.id,
        platform_username: profile.username,
        access_token: encryptedTokens.accessToken,
        refresh_token: encryptedTokens.refreshToken || null,
        token_expires_at: encryptedTokens.expiresAt || null,
        is_active: true,
        sync_status: 'idle',
        sync_error: null,
        updated_at: db.fn.now(),
      })
      .returning('*');

    return mapPlatformAccount(updated);
  }

  // Create new platform account
  const accountId = generateUUID();
  await db('platform_accounts').insert({
    id: accountId,
    user_id: userId,
    platform,
    platform_user_id: profile.id,
    platform_username: profile.username,
    access_token: encryptedTokens.accessToken,
    refresh_token: encryptedTokens.refreshToken || null,
    token_expires_at: encryptedTokens.expiresAt || null,
    is_active: true,
    sync_status: 'idle',
  });

  const account = await db('platform_accounts').where({ id: accountId }).first();
  return mapPlatformAccount(account);
}

/**
 * Get user's platform accounts
 */
export async function getUserPlatformAccounts(userId: string): Promise<PlatformAccount[]> {
  const accounts = await db('platform_accounts').where({ user_id: userId });

  return accounts.map(mapPlatformAccount);
}

/**
 * Get specific platform account
 */
export async function getPlatformAccount(
  userId: string,
  platform: Platform
): Promise<PlatformAccount | null> {
  const account = await db('platform_accounts')
    .where({ user_id: userId, platform })
    .first();

  if (!account) {
    return null;
  }

  return mapPlatformAccount(account);
}

/**
 * Disconnect platform account
 */
export async function disconnectPlatformAccount(
  userId: string,
  platform: Platform
): Promise<void> {
  await db('platform_accounts')
    .where({ user_id: userId, platform })
    .update({
      is_active: false,
      updated_at: db.fn.now(),
    });
}

/**
 * Delete platform account and associated data
 */
export async function deletePlatformAccount(
  userId: string,
  platform: Platform
): Promise<void> {
  await db('platform_accounts')
    .where({ user_id: userId, platform })
    .delete();
}

/**
 * Map database row to PlatformAccount entity
 */
function mapPlatformAccount(row: any): PlatformAccount {
  return {
    id: row.id,
    userId: row.user_id,
    platform: row.platform,
    platformUserId: row.platform_user_id,
    platformUsername: row.platform_username,
    accessToken: row.access_token,
    refreshToken: row.refresh_token,
    tokenExpiresAt: row.token_expires_at,
    isActive: row.is_active,
    lastSyncAt: row.last_sync_at,
    syncStatus: row.sync_status,
    syncError: row.sync_error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
