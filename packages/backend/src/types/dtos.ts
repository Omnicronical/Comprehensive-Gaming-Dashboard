// Data Transfer Objects for API requests and responses

import { Platform, PrivacySettings, NotificationPreferences } from './entities';

// Authentication DTOs
export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    avatarUrl: string | null;
  };
  token: string;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
}

// Platform DTOs
export interface PlatformAuthUrlResponse {
  authUrl: string;
  state: string;
}

export interface PlatformCallbackRequest {
  code: string;
  state: string;
}

export interface PlatformAccountResponse {
  id: string;
  platform: Platform;
  platformUsername: string;
  isActive: boolean;
  lastSyncAt: string | null;
  syncStatus: 'idle' | 'syncing' | 'error';
}

// Analytics DTOs
export interface PlaytimeAnalyticsQuery {
  platform?: Platform;
  startDate?: string;
  endDate?: string;
  genre?: string;
}

export interface PlaytimeAnalyticsResponse {
  totalMinutes: number;
  byPlatform: Record<string, number>;
  byGame: Array<{
    gameId: string;
    gameTitle: string;
    minutes: number;
    platforms: string[];
  }>;
}

export interface SpendingAnalyticsQuery {
  platform?: Platform;
  startDate?: string;
  endDate?: string;
  currency?: string;
}

export interface SpendingAnalyticsResponse {
  totalAmount: number;
  currency: string;
  byPlatform: Record<string, number>;
  byMonth: Array<{
    month: string;
    amount: number;
  }>;
  byGame: Array<{
    gameId: string;
    gameTitle: string;
    amount: number;
  }>;
}

export interface AchievementAnalyticsQuery {
  platform?: Platform;
  gameId?: string;
}

export interface AchievementAnalyticsResponse {
  totalAchievements: number;
  byPlatform: Record<string, number>;
  byGame: Array<{
    gameId: string;
    gameTitle: string;
    achievementCount: number;
    completionPercentage: number;
  }>;
  recent: Array<{
    id: string;
    name: string;
    gameTitle: string;
    platform: string;
    unlockedAt: string;
    rarity: number | null;
  }>;
}

// Game DTOs
export interface GameSearchQuery {
  query?: string;
  platform?: Platform;
  genre?: string;
  sortBy?: 'title' | 'playtime' | 'recent' | 'spending';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface GameDetailResponse {
  game: {
    id: string;
    title: string;
    platforms: string[];
    genres: string[];
    coverImageUrl: string | null;
    developer: string | null;
    publisher: string | null;
  };
  stats: {
    totalPlaytimeMinutes: number;
    totalSpending: number;
    achievementCount: number;
    sessionCount: number;
    firstPlayed: string | null;
    lastPlayed: string | null;
  };
  playtimeByPlatform: Record<string, number>;
}

// Sync DTOs
export interface TriggerSyncRequest {
  platformAccountId: string;
  syncType?: 'full' | 'incremental';
}

export interface SyncStatusResponse {
  jobId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  itemsSynced: number;
  errors: Array<{
    message: string;
    timestamp: string;
  }>;
}

// Export DTOs
export interface ExportRequest {
  format: 'json' | 'csv';
  platform?: Platform;
  startDate?: string;
  endDate?: string;
}

export interface ExportStatusResponse {
  exportId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  expiresAt?: string;
}

// User DTOs
export interface UpdateProfileRequest {
  displayName?: string;
  avatarUrl?: string;
  preferredCurrency?: string;
  timezone?: string;
}

export interface UpdatePrivacySettingsRequest {
  privacySettings?: Partial<PrivacySettings>;
  notificationPreferences?: Partial<NotificationPreferences>;
}

// Widget DTOs
export interface UpdateWidgetLayoutRequest {
  layout: Array<{
    widgetId: string;
    type: string;
    position: { x: number; y: number };
    size: { w: number; h: number };
    config: Record<string, unknown>;
  }>;
}

// Notification DTOs
export interface NotificationListQuery {
  unreadOnly?: boolean;
  type?: string;
  limit?: number;
  offset?: number;
}

// Friend DTOs
export interface SendFriendInviteRequest {
  email?: string;
  username?: string;
}

export interface FriendComparisonResponse {
  user: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
  };
  friend: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
  };
  comparison: {
    totalPlaytime: {
      user: number;
      friend: number;
    };
    totalAchievements: {
      user: number;
      friend: number;
    };
    commonGames: Array<{
      gameId: string;
      gameTitle: string;
      userPlaytime: number;
      friendPlaytime: number;
    }>;
  };
}
