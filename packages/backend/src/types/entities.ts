// Core entity interfaces for the unified data model

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  avatarUrl: string | null;
  preferredCurrency: string;
  timezone: string;
  privacySettings: PrivacySettings;
  notificationPreferences: NotificationPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'friends' | 'private';
  showPlaytime: boolean;
  showSpending: boolean;
  showAchievements: boolean;
}

export interface NotificationPreferences {
  syncFailures: boolean;
  achievements: boolean;
  milestones: boolean;
  friendActivity: boolean;
}

export type Platform = 'steam' | 'psn' | 'xbox' | 'riot' | 'epic' | 'ubisoft' | 'nintendo';

export interface PlatformAccount {
  id: string;
  userId: string;
  platform: Platform;
  platformUserId: string;
  platformUsername: string;
  accessToken: string; // Encrypted
  refreshToken: string | null; // Encrypted
  tokenExpiresAt: Date | null;
  isActive: boolean;
  lastSyncAt: Date | null;
  syncStatus: 'idle' | 'syncing' | 'error';
  syncError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Game {
  id: string;
  title: string;
  normalizedTitle: string;
  platforms: string[];
  genres: string[];
  releaseDate: Date | null;
  coverImageUrl: string | null;
  developer: string | null;
  publisher: string | null;
  metadata: GameMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface GameMetadata {
  steamAppId?: string;
  psnTitleId?: string;
  xboxTitleId?: string;
  riotGameId?: string;
  epicGameId?: string;
  ubisoftGameId?: string;
  nintendoTitleId?: string;
  [key: string]: string | undefined;
}

export interface GameSession {
  id: string;
  userId: string;
  gameId: string;
  platformAccountId: string;
  startTime: Date;
  endTime: Date | null;
  durationMinutes: number;
  platform: string;
  platformSessionId: string | null;
  inGameStats: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Achievement {
  id: string;
  userId: string;
  gameId: string;
  platformAccountId: string;
  platformAchievementId: string;
  name: string;
  description: string;
  iconUrl: string | null;
  unlockedAt: Date;
  rarity: number | null;
  platform: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

export type PurchaseItemType = 'game' | 'dlc' | 'in-game' | 'subscription';

export interface Purchase {
  id: string;
  userId: string;
  gameId: string | null;
  platformAccountId: string;
  itemName: string;
  itemType: PurchaseItemType;
  amount: number;
  currency: string;
  amountUsd: number;
  purchaseDate: Date;
  platform: string;
  platformTransactionId: string | null;
  createdAt: Date;
}

export type SyncJobStatus = 'pending' | 'running' | 'completed' | 'failed';
export type SyncJobType = 'full' | 'incremental';

export interface SyncJob {
  id: string;
  userId: string;
  platformAccountId: string;
  status: SyncJobStatus;
  syncType: SyncJobType;
  startedAt: Date | null;
  completedAt: Date | null;
  itemsSynced: number;
  errors: SyncError[];
  retryCount: number;
  nextRetryAt: Date | null;
  createdAt: Date;
}

export interface SyncError {
  timestamp: Date;
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface WidgetConfig {
  id: string;
  userId: string;
  layout: WidgetLayout[];
  createdAt: Date;
  updatedAt: Date;
}

export interface WidgetLayout {
  widgetId: string;
  type: string;
  position: { x: number; y: number };
  size: { w: number; h: number };
  config: Record<string, unknown>;
}

export type NotificationType = 'sync_failure' | 'achievement' | 'milestone' | 'friend_activity';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date;
}

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export interface Friendship {
  id: string;
  userId: string;
  friendId: string;
  status: FriendshipStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Type guards for runtime validation
export function isUser(obj: unknown): obj is User {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'email' in obj &&
    'passwordHash' in obj &&
    'displayName' in obj
  );
}

export function isPlatformAccount(obj: unknown): obj is PlatformAccount {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'userId' in obj &&
    'platform' in obj &&
    'platformUserId' in obj
  );
}

export function isGame(obj: unknown): obj is Game {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'title' in obj &&
    'normalizedTitle' in obj &&
    'platforms' in obj &&
    Array.isArray((obj as Game).platforms)
  );
}

export function isGameSession(obj: unknown): obj is GameSession {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'userId' in obj &&
    'gameId' in obj &&
    'durationMinutes' in obj
  );
}

export function isAchievement(obj: unknown): obj is Achievement {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'userId' in obj &&
    'gameId' in obj &&
    'platformAchievementId' in obj &&
    'unlockedAt' in obj
  );
}

export function isPurchase(obj: unknown): obj is Purchase {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'userId' in obj &&
    'itemName' in obj &&
    'amount' in obj &&
    'currency' in obj
  );
}

export function isSyncJob(obj: unknown): obj is SyncJob {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'userId' in obj &&
    'platformAccountId' in obj &&
    'status' in obj
  );
}

export function isNotification(obj: unknown): obj is Notification {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'userId' in obj &&
    'type' in obj &&
    'title' in obj &&
    'message' in obj
  );
}
