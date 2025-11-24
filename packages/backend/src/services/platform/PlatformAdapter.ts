import {
  TokenSet,
  RawGame,
  RawPlaytime,
  RawAchievement,
  RawPurchase,
  RawProfile,
  RateLimitConfig,
} from '../../types/platform';
import { Game, GameSession, Achievement, Purchase, Platform } from '../../types/entities';
import { encrypt, decrypt } from '../../utils/crypto';

/**
 * Abstract base class for platform adapters
 * Each gaming platform (Steam, PSN, Xbox, etc.) implements this interface
 */
export abstract class PlatformAdapter {
  protected platform: Platform;

  constructor(platform: Platform) {
    this.platform = platform;
  }

  // ============ Authentication Methods ============

  /**
   * Generate OAuth authorization URL
   */
  abstract getAuthUrl(redirectUri: string, state: string): string;

  /**
   * Exchange authorization code for tokens
   */
  abstract exchangeCode(code: string, redirectUri: string): Promise<TokenSet>;

  /**
   * Refresh expired access token
   */
  abstract refreshToken(refreshToken: string): Promise<TokenSet>;

  // ============ Data Fetching Methods ============

  /**
   * Fetch user's games from platform
   */
  abstract fetchGames(tokens: TokenSet): Promise<RawGame[]>;

  /**
   * Fetch playtime data for user's games
   */
  abstract fetchPlaytime(tokens: TokenSet): Promise<RawPlaytime[]>;

  /**
   * Fetch achievements for a specific game
   */
  abstract fetchAchievements(tokens: TokenSet, gameId: string): Promise<RawAchievement[]>;

  /**
   * Fetch purchase history (if available)
   */
  abstract fetchPurchases(tokens: TokenSet): Promise<RawPurchase[]>;

  /**
   * Fetch user profile information
   */
  abstract fetchProfile(tokens: TokenSet): Promise<RawProfile>;

  // ============ Rate Limiting ============

  /**
   * Get rate limit configuration for this platform
   */
  abstract getRateLimits(): RateLimitConfig;

  // ============ Data Transformation Methods ============

  /**
   * Transform platform-specific game data to unified model
   */
  abstract transformGame(raw: RawGame): Partial<Game>;

  /**
   * Transform platform-specific playtime data to unified session
   */
  abstract transformSession(raw: RawPlaytime, gameId: string, userId: string): Partial<GameSession>;

  /**
   * Transform platform-specific achievement to unified model
   */
  abstract transformAchievement(raw: RawAchievement, gameId: string, userId: string): Partial<Achievement>;

  /**
   * Transform platform-specific purchase to unified model
   */
  abstract transformPurchase(raw: RawPurchase, userId: string): Partial<Purchase>;

  // ============ Token Encryption Helpers ============

  /**
   * Encrypt OAuth tokens before storage
   */
  protected encryptToken(token: string): string {
    return encrypt(token);
  }

  /**
   * Decrypt OAuth tokens after retrieval
   */
  protected decryptToken(encryptedToken: string): string {
    return decrypt(encryptedToken);
  }

  /**
   * Encrypt token set
   */
  public encryptTokenSet(tokens: TokenSet): {
    accessToken: string;
    refreshToken?: string;
    expiresAt?: Date;
  } {
    return {
      accessToken: this.encryptToken(tokens.accessToken),
      refreshToken: tokens.refreshToken ? this.encryptToken(tokens.refreshToken) : undefined,
      expiresAt: tokens.expiresAt,
    };
  }

  /**
   * Decrypt token set
   */
  public decryptTokenSet(encryptedTokens: {
    accessToken: string;
    refreshToken?: string;
    expiresAt?: Date;
  }): TokenSet {
    return {
      accessToken: this.decryptToken(encryptedTokens.accessToken),
      refreshToken: encryptedTokens.refreshToken
        ? this.decryptToken(encryptedTokens.refreshToken)
        : undefined,
      expiresAt: encryptedTokens.expiresAt,
    };
  }

  // ============ Utility Methods ============

  /**
   * Normalize game title for cross-platform matching
   */
  protected normalizeTitle(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') // Remove special characters
      .trim();
  }

  /**
   * Convert playtime to minutes
   */
  protected convertToMinutes(value: number, unit: 'seconds' | 'minutes' | 'hours'): number {
    switch (unit) {
      case 'seconds':
        return Math.round(value / 60);
      case 'minutes':
        return Math.round(value);
      case 'hours':
        return Math.round(value * 60);
      default:
        return value;
    }
  }

  /**
   * Check if tokens are expired
   */
  protected isTokenExpired(expiresAt?: Date): boolean {
    if (!expiresAt) {
      return false;
    }
    return new Date() >= expiresAt;
  }

  /**
   * Get platform name
   */
  public getPlatform(): Platform {
    return this.platform;
  }
}
