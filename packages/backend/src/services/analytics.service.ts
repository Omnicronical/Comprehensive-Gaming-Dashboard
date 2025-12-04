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
  console.log('=== getPlaytimeAnalytics called ===');
  console.log('userId:', userId);
  console.log('filters:', filters);

  // First, let's see what's in the game_sessions table
  const allSessionsInDb = await db('game_sessions');
  console.log(`Total sessions in DB: ${allSessionsInDb.length}`);
  if (allSessionsInDb.length > 0) {
    console.log('Sample session:', allSessionsInDb[0]);
  }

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

  // Get all sessions matching the filters
  const allSessions = await query;
  console.log(`Found ${allSessions.length} sessions for user ${userId} after filtering`);

  // Calculate total playtime
  const totalMinutes = allSessions.reduce((sum: number, session: any) => {
    return sum + Number(session.duration_minutes || 0);
  }, 0);

  // Aggregate by platform
  const platformMap = new Map<Platform, number>();
  allSessions.forEach((session: any) => {
    const platform = session.platform as Platform;
    const minutes = Number(session.duration_minutes || 0);
    console.log(`Session: platform=${platform}, minutes=${minutes}`);
    platformMap.set(platform, (platformMap.get(platform) || 0) + minutes);
  });

  const byPlatform = Array.from(platformMap.entries()).map(([platform, minutes]) => ({
    platform,
    minutes,
  }));
  console.log(`byPlatform result:`, byPlatform);

  // Get playtime by game with game details
  // Use the same sessions we already fetched
  const allGames: any[] = await db('games');
  const gamesMap = new Map(allGames.map((g: any) => [g.id, g]));

  // Aggregate platforms for each game
  const gameMap = new Map<
    string,
    { gameId: string; gameTitle: string; minutes: number; platforms: Set<Platform> }
  >();

  allSessions.forEach((session: any) => {
    const gameId = session.game_id;
    const game = gamesMap.get(gameId);

    if (!game) return;

    if (!gameMap.has(gameId)) {
      gameMap.set(gameId, {
        gameId,
        gameTitle: game.title,
        minutes: 0,
        platforms: new Set(),
      });
    }
    const gameData = gameMap.get(gameId)!;
    gameData.minutes += Number(session.duration_minutes || 0);
    gameData.platforms.add(session.platform as Platform);
  });

  const byGame = Array.from(gameMap.values()).map((game) => ({
    gameId: game.gameId,
    gameTitle: game.gameTitle,
    minutes: game.minutes,
    platforms: Array.from(game.platforms),
  }));

  // Get playtime by genre (if genre filter is applied or for all genres)
  // Reuse the sessions we already fetched and aggregate by genre in JavaScript
  const genreMap = new Map<string, number>();

  allSessions.forEach((session: any) => {
    const game = gamesMap.get(session.game_id);
    if (!game || !game.genres) return;

    const genres = typeof game.genres === 'string' ? JSON.parse(game.genres) : game.genres;
    const minutes = Number(session.duration_minutes || 0);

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
  const totalResults = await query.clone().sum('amount_usd as total');
  const totalUsd = Number(totalResults[0]?.total || 0);

  // Get spending by platform
  // Get all purchases and aggregate in JavaScript
  const allPurchases = await query.clone();

  // Aggregate by platform
  const platformSpendingMap = new Map<Platform, number>();
  allPurchases.forEach((purchase: any) => {
    const platform = purchase.platform as Platform;
    const amount = Number(purchase.amount_usd || 0);
    platformSpendingMap.set(platform, (platformSpendingMap.get(platform) || 0) + amount);
  });

  const byPlatform = Array.from(platformSpendingMap.entries()).map(([platform, amountUsd]) => ({
    platform,
    amountUsd,
  }));

  // Get spending by game
  // Get all purchases with game info and aggregate in JavaScript
  const purchasesWithGames = await query.clone();

  // Get all games for lookup
  const allGames: any[] = await db('games');
  const gamesMap = new Map(allGames.map((g: any) => [g.id, g]));

  // Aggregate by game
  const gameSpendingMap = new Map<
    string,
    { gameId: string; gameTitle: string; amountUsd: number }
  >();
  purchasesWithGames.forEach((purchase: any) => {
    if (!purchase.game_id) return;

    const game = gamesMap.get(purchase.game_id);
    if (!game) return;

    const gameId = purchase.game_id;
    const amount = Number(purchase.amount_usd || 0);

    if (!gameSpendingMap.has(gameId)) {
      gameSpendingMap.set(gameId, {
        gameId,
        gameTitle: game.title || 'Unknown',
        amountUsd: 0,
      });
    }

    const gameSpending = gameSpendingMap.get(gameId)!;
    gameSpending.amountUsd += amount;
  });

  const byGame = Array.from(gameSpendingMap.values());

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

  // Get all purchases and aggregate in JavaScript
  const allPurchases = await query.clone().select('purchase_date', 'amount_usd');

  // Aggregate by month
  const monthlyMap = new Map<string, number>();
  const quarterlyMap = new Map<string, number>();
  const yearlyMap = new Map<string, number>();

  allPurchases.forEach((row: any) => {
    const date = new Date(row.purchase_date);
    const amount = Number(row.amount_usd || 0);

    // Monthly
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(month, (monthlyMap.get(month) || 0) + amount);

    // Quarterly
    const quarter = `${date.getFullYear()}-Q${Math.floor(date.getMonth() / 3) + 1}`;
    quarterlyMap.set(quarter, (quarterlyMap.get(quarter) || 0) + amount);

    // Yearly
    const year = String(date.getFullYear());
    yearlyMap.set(year, (yearlyMap.get(year) || 0) + amount);
  });

  const monthly = Array.from(monthlyMap.entries())
    .map(([month, amountUsd]) => ({ month, amountUsd }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const quarterly = Array.from(quarterlyMap.entries())
    .map(([quarter, amountUsd]) => ({ quarter, amountUsd }))
    .sort((a, b) => a.quarter.localeCompare(b.quarter));

  const yearly = Array.from(yearlyMap.entries())
    .map(([year, amountUsd]) => ({ year, amountUsd }))
    .sort((a, b) => a.year.localeCompare(b.year));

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
