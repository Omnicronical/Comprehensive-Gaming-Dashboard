import db from '../db/connection';
import { Platform } from '../types/entities';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Analytics Service
 * Provides aggregated analytics data for playtime, spending, and achievements
 */

// ============================================================================
// Playtime Analytics
// ============================================================================

export interface PlaytimeAnalytics {
  totalMinutes: number;
  byPlatform: Array<{ platform: Platform; minutes: number }>;
  byGame: Array<{ gameId: string; gameTitle: string; minutes: number; platforms: Platform[] }>;
  byGenre: Array<{ genre: string; minutes: number }>;
}

export interface PlaytimeFilters {
  platforms?: Platform[];
  genres?: string[];
  startDate?: Date;
  endDate?: Date;
}

/**
 * Get comprehensive playtime analytics for a user
 * Implements Requirements 5.1, 5.2, 5.3, 5.4
 */
export async function getPlaytimeAnalytics(
  userId: string,
  filters?: PlaytimeFilters
): Promise<PlaytimeAnalytics> {
  // Build base query with filters
  let query = db('game_sessions').where('game_sessions.user_id', userId);

  // Apply date range filter
  if (filters?.startDate) {
    query = query.where('game_sessions.start_time', '>=', filters.startDate);
  }
  if (filters?.endDate) {
    query = query.where('game_sessions.start_time', '<=', filters.endDate);
  }

  // Apply platform filter
  if (filters?.platforms && filters.platforms.length > 0) {
    query = query.whereIn('game_sessions.platform', filters.platforms);
  }

  // Get total playtime
  const totalResult = await query.clone().sum('duration_minutes as total').first();
  const totalMinutes = Number(totalResult?.total || 0);

  // Get playtime by platform
  const byPlatformQuery = query
    .clone()
    .select('platform')
    .sum('duration_minutes as minutes')
    .groupBy('platform');

  const byPlatformResults = await byPlatformQuery;
  const byPlatform = byPlatformResults.map((row: any) => ({
    platform: row.platform as Platform,
    minutes: Number(row.minutes || 0),
  }));

  // Get playtime by game with game details
  const byGameQuery = query
    .clone()
    .join('games', 'game_sessions.game_id', 'games.id')
    .select('games.id as gameId', 'games.title as gameTitle')
    .select(db.raw('GROUP_CONCAT(DISTINCT game_sessions.platform) as platforms'))
    .sum('game_sessions.duration_minutes as minutes')
    .groupBy('games.id', 'games.title');

  const byGameResults = await byGameQuery;
  const byGame = byGameResults.map((row: any) => ({
    gameId: row.gameId,
    gameTitle: row.gameTitle,
    minutes: Number(row.minutes || 0),
    platforms: (row.platforms || '').split(',').filter(Boolean) as Platform[],
  }));

  // Get playtime by genre (if genre filter is applied or for all genres)
  let byGenreQuery = db('game_sessions')
    .join('games', 'game_sessions.game_id', 'games.id')
    .where('game_sessions.user_id', userId);

  // Apply same filters to genre query
  if (filters?.startDate) {
    byGenreQuery = byGenreQuery.where('game_sessions.start_time', '>=', filters.startDate);
  }
  if (filters?.endDate) {
    byGenreQuery = byGenreQuery.where('game_sessions.start_time', '<=', filters.endDate);
  }
  if (filters?.platforms && filters.platforms.length > 0) {
    byGenreQuery = byGenreQuery.whereIn('game_sessions.platform', filters.platforms);
  }

  const byGenreResults = await byGenreQuery
    .select('games.genres')
    .sum('game_sessions.duration_minutes as minutes')
    .groupBy('games.genres');

  // Parse genres from JSON and aggregate
  const genreMap = new Map<string, number>();
  byGenreResults.forEach((row: any) => {
    const genres = JSON.parse(row.genres || '[]');
    const minutes = Number(row.minutes || 0);
    genres.forEach((genre: string) => {
      genreMap.set(genre, (genreMap.get(genre) || 0) + minutes);
    });
  });

  const byGenre = Array.from(genreMap.entries())
    .map(([genre, minutes]) => ({ genre, minutes }))
    .filter((item) => !filters?.genres || filters.genres.includes(item.genre))
    .sort((a, b) => b.minutes - a.minutes);

  return {
    totalMinutes,
    byPlatform,
    byGame,
    byGenre,
  };
}

/**
 * Get playtime distribution for a specific game across platforms
 * Implements Requirement 5.4
 */
export async function getGamePlaytimeDistribution(
  userId: string,
  gameId: string
): Promise<Array<{ platform: Platform; minutes: number }>> {
  const results = await db('game_sessions')
    .where({ user_id: userId, game_id: gameId })
    .select('platform')
    .sum('duration_minutes as minutes')
    .groupBy('platform');

  return results.map((row: any) => ({
    platform: row.platform as Platform,
    minutes: Number(row.minutes || 0),
  }));
}

// ============================================================================
// Spending Analytics
// ============================================================================

export interface SpendingAnalytics {
  totalUsd: number;
  byPlatform: Array<{ platform: Platform; amountUsd: number }>;
  byGame: Array<{ gameId: string; gameTitle: string; amountUsd: number }>;
  trends: {
    monthly: Array<{ month: string; amountUsd: number }>;
    quarterly: Array<{ quarter: string; amountUsd: number }>;
    yearly: Array<{ year: string; amountUsd: number }>;
  };
}

export interface SpendingFilters {
  platforms?: Platform[];
  startDate?: Date;
  endDate?: Date;
}

/**
 * Get comprehensive spending analytics for a user
 * Implements Requirements 6.1, 6.2, 6.4
 */
export async function getSpendingAnalytics(
  userId: string,
  filters?: SpendingFilters
): Promise<SpendingAnalytics> {
  // Build base query with filters
  let query = db('purchases').where('purchases.user_id', userId);

  // Apply date range filter
  if (filters?.startDate) {
    query = query.where('purchases.purchase_date', '>=', filters.startDate);
  }
  if (filters?.endDate) {
    query = query.where('purchases.purchase_date', '<=', filters.endDate);
  }

  // Apply platform filter
  if (filters?.platforms && filters.platforms.length > 0) {
    query = query.whereIn('purchases.platform', filters.platforms);
  }

  // Get total spending (in USD)
  const totalResult = await query.clone().sum('amount_usd as total').first();
  const totalUsd = Number(totalResult?.total || 0);

  // Get spending by platform
  const byPlatformQuery = query
    .clone()
    .select('platform')
    .sum('amount_usd as amountUsd')
    .groupBy('platform');

  const byPlatformResults = await byPlatformQuery;
  const byPlatform = byPlatformResults.map((row: any) => ({
    platform: row.platform as Platform,
    amountUsd: Number(row.amountUsd || 0),
  }));

  // Get spending by game
  const byGameQuery = query
    .clone()
    .leftJoin('games', 'purchases.game_id', 'games.id')
    .select('games.id as gameId', 'games.title as gameTitle')
    .sum('purchases.amount_usd as amountUsd')
    .groupBy('games.id', 'games.title')
    .whereNotNull('purchases.game_id');

  const byGameResults = await byGameQuery;
  const byGame = byGameResults.map((row: any) => ({
    gameId: row.gameId,
    gameTitle: row.gameTitle || 'Unknown',
    amountUsd: Number(row.amountUsd || 0),
  }));

  // Get spending trends
  const trends = await getSpendingTrends(userId, filters);

  return {
    totalUsd,
    byPlatform,
    byGame,
    trends,
  };
}

/**
 * Calculate spending trends (monthly, quarterly, yearly)
 * Implements Requirement 6.4
 */
async function getSpendingTrends(
  userId: string,
  filters?: SpendingFilters
): Promise<SpendingAnalytics['trends']> {
  let query = db('purchases').where('purchases.user_id', userId);

  if (filters?.startDate) {
    query = query.where('purchases.purchase_date', '>=', filters.startDate);
  }
  if (filters?.endDate) {
    query = query.where('purchases.purchase_date', '<=', filters.endDate);
  }
  if (filters?.platforms && filters.platforms.length > 0) {
    query = query.whereIn('purchases.platform', filters.platforms);
  }

  // Monthly trends
  const monthlyResults = await query
    .clone()
    .select(db.raw("strftime('%Y-%m', purchase_date) as month"))
    .sum('amount_usd as amountUsd')
    .groupBy(db.raw("strftime('%Y-%m', purchase_date)"))
    .orderBy('month');

  const monthly = monthlyResults.map((row: any) => ({
    month: row.month,
    amountUsd: Number(row.amountUsd || 0),
  }));

  // Quarterly trends
  const quarterlyResults = await query
    .clone()
    .select(
      db.raw(
        "strftime('%Y', purchase_date) || '-Q' || ((CAST(strftime('%m', purchase_date) AS INTEGER) - 1) / 3 + 1) as quarter"
      )
    )
    .sum('amount_usd as amountUsd')
    .groupBy(
      db.raw(
        "strftime('%Y', purchase_date) || '-Q' || ((CAST(strftime('%m', purchase_date) AS INTEGER) - 1) / 3 + 1)"
      )
    )
    .orderBy('quarter');

  const quarterly = quarterlyResults.map((row: any) => ({
    quarter: row.quarter,
    amountUsd: Number(row.amountUsd || 0),
  }));

  // Yearly trends
  const yearlyResults = await query
    .clone()
    .select(db.raw("strftime('%Y', purchase_date) as year"))
    .sum('amount_usd as amountUsd')
    .groupBy(db.raw("strftime('%Y', purchase_date)"))
    .orderBy('year');

  const yearly = yearlyResults.map((row: any) => ({
    year: row.year,
    amountUsd: Number(row.amountUsd || 0),
  }));

  return {
    monthly,
    quarterly,
    yearly,
  };
}

// ============================================================================
// Achievement Analytics
// ============================================================================

export interface AchievementAnalytics {
  totalCount: number;
  byGame: Array<{
    gameId: string;
    gameTitle: string;
    count: number;
    byPlatform: Array<{ platform: Platform; count: number }>;
  }>;
  recent: Array<{
    id: string;
    name: string;
    gameTitle: string;
    platform: Platform;
    unlockedAt: Date;
    rarity: number | null;
  }>;
}

export interface AchievementFilters {
  platforms?: Platform[];
  gameId?: string;
}

/**
 * Get comprehensive achievement analytics for a user
 * Implements Requirements 7.1, 7.4
 */
export async function getAchievementAnalytics(
  userId: string,
  filters?: AchievementFilters
): Promise<AchievementAnalytics> {
  // Build base query with filters
  let query = db('achievements').where('achievements.user_id', userId);

  // Apply platform filter
  if (filters?.platforms && filters.platforms.length > 0) {
    query = query.whereIn('achievements.platform', filters.platforms);
  }

  // Apply game filter
  if (filters?.gameId) {
    query = query.where('achievements.game_id', filters.gameId);
  }

  // Get total achievement count
  const totalResult = await query.clone().count('* as count').first();
  const totalCount = Number(totalResult?.count || 0);

  // Get achievements grouped by game and platform
  const byGameQuery = db('achievements')
    .join('games', 'achievements.game_id', 'games.id')
    .where('achievements.user_id', userId);

  if (filters?.platforms && filters.platforms.length > 0) {
    byGameQuery.whereIn('achievements.platform', filters.platforms);
  }
  if (filters?.gameId) {
    byGameQuery.where('achievements.game_id', filters.gameId);
  }

  const byGameResults = await byGameQuery
    .select('games.id as gameId', 'games.title as gameTitle', 'achievements.platform')
    .count('* as count')
    .groupBy('games.id', 'games.title', 'achievements.platform');

  // Group by game and aggregate platforms
  const gameMap = new Map<
    string,
    {
      gameId: string;
      gameTitle: string;
      count: number;
      byPlatform: Array<{ platform: Platform; count: number }>;
    }
  >();

  byGameResults.forEach((row: any) => {
    const gameId = row.gameId;
    const count = Number(row.count || 0);

    if (!gameMap.has(gameId)) {
      gameMap.set(gameId, {
        gameId,
        gameTitle: row.gameTitle,
        count: 0,
        byPlatform: [],
      });
    }

    const game = gameMap.get(gameId)!;
    game.count += count;
    game.byPlatform.push({
      platform: row.platform as Platform,
      count,
    });
  });

  const byGame = Array.from(gameMap.values()).sort((a, b) => b.count - a.count);

  // Get recent achievements
  const recentQuery = db('achievements')
    .join('games', 'achievements.game_id', 'games.id')
    .where('achievements.user_id', userId);

  if (filters?.platforms && filters.platforms.length > 0) {
    recentQuery.whereIn('achievements.platform', filters.platforms);
  }
  if (filters?.gameId) {
    recentQuery.where('achievements.game_id', filters.gameId);
  }

  const recentResults = await recentQuery
    .select(
      'achievements.id',
      'achievements.name',
      'games.title as gameTitle',
      'achievements.platform',
      'achievements.unlocked_at',
      'achievements.rarity'
    )
    .orderBy('achievements.unlocked_at', 'desc')
    .limit(20);

  const recent = recentResults.map((row: any) => ({
    id: row.id,
    name: row.name,
    gameTitle: row.gameTitle,
    platform: row.platform as Platform,
    unlockedAt: row.unlocked_at,
    rarity: row.rarity,
  }));

  return {
    totalCount,
    byGame,
    recent,
  };
}

/**
 * Match cross-platform achievements for the same game
 * Implements Requirement 7.4
 */
export async function getCrossPlatformAchievements(
  userId: string,
  gameId: string
): Promise<
  Array<{
    achievementName: string;
    platforms: Array<{ platform: Platform; unlockedAt: Date; rarity: number | null }>;
  }>
> {
  const achievements = await db('achievements')
    .where({ user_id: userId, game_id: gameId })
    .select('name', 'platform', 'unlocked_at', 'rarity')
    .orderBy('name');

  // Group achievements by normalized name for cross-platform matching
  const achievementMap = new Map<
    string,
    Array<{
      platform: Platform;
      unlockedAt: Date;
      rarity: number | null;
    }>
  >();

  achievements.forEach((row: any) => {
    const normalizedName = row.name.toLowerCase().trim();

    if (!achievementMap.has(normalizedName)) {
      achievementMap.set(normalizedName, []);
    }

    achievementMap.get(normalizedName)!.push({
      platform: row.platform as Platform,
      unlockedAt: row.unlocked_at,
      rarity: row.rarity,
    });
  });

  // Convert to array and filter for cross-platform achievements
  return Array.from(achievementMap.entries())
    .filter(([_, platforms]) => platforms.length > 1)
    .map(([name, platforms]) => ({
      achievementName: name,
      platforms: platforms.sort(
        (a, b) => new Date(a.unlockedAt).getTime() - new Date(b.unlockedAt).getTime()
      ),
    }));
}
