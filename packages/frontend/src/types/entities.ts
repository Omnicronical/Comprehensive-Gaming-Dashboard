// Shared entity interfaces for frontend (mirrors backend types)

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  preferredCurrency: string;
  timezone: string;
  privacySettings: PrivacySettings;
  notificationPreferences: NotificationPreferences;
  createdAt: string;
  updatedAt: string;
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
  isActive: boolean;
  lastSyncAt: string | null;
  syncStatus: 'idle' | 'syncing' | 'error';
  syncError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Game {
  id: string;
  title: string;
  normalizedTitle: string;
  platforms: string[];
  genres: string[];
  releaseDate: string | null;
  coverImageUrl: string | null;
  developer: string | null;
  publisher: string | null;
  metadata: GameMetadata;
  createdAt: string;
  updatedAt: string;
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
  startTime: string;
  endTime: string | null;
  durationMinutes: number;
  platform: string;
  platformSessionId: string | null;
  inGameStats: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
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
  unlockedAt: string;
  rarity: number | null;
  platform: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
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
  purchaseDate: string;
  platform: string;
  platformTransactionId: string | null;
  createdAt: string;
}

export type SyncJobStatus = 'pending' | 'running' | 'completed' | 'failed';
export type SyncJobType = 'full' | 'incremental';

export interface SyncJob {
  id: string;
  userId: string;
  platformAccountId: string;
  status: SyncJobStatus;
  syncType: SyncJobType;
  startedAt: string | null;
  completedAt: string | null;
  itemsSynced: number;
  errors: SyncError[];
  retryCount: number;
  nextRetryAt: string | null;
  createdAt: string;
}

export interface SyncError {
  timestamp: string;
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface WidgetConfig {
  id: string;
  userId: string;
  layout: WidgetLayout[];
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
}

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export interface Friendship {
  id: string;
  userId: string;
  friendId: string;
  status: FriendshipStatus;
  createdAt: string;
  updatedAt: string;
}
