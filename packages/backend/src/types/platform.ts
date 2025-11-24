// Platform-specific raw data types (before transformation to unified model)

export interface TokenSet {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
}

export interface RawGame {
  id: string;
  name: string;
  [key: string]: unknown;
}

export interface RawPlaytime {
  gameId: string;
  minutes?: number;
  hours?: number;
  seconds?: number;
  lastPlayed?: Date;
  [key: string]: unknown;
}

export interface RawAchievement {
  id: string;
  name: string;
  description: string;
  iconUrl?: string;
  unlocked: boolean;
  unlockedAt?: Date;
  rarity?: number;
  [key: string]: unknown;
}

export interface RawPurchase {
  id: string;
  name: string;
  type: string;
  amount: number;
  currency: string;
  date: Date;
  [key: string]: unknown;
}

export interface RawProfile {
  id: string;
  username: string;
  [key: string]: unknown;
}

export interface RateLimitConfig {
  requestsPerMinute: number;
  requestsPerHour: number;
  requestsPerDay: number;
}
