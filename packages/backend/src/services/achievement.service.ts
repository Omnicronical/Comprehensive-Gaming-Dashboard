import db from '../db/connection';
import { Achievement } from '../types/entities';
import { generateUUID } from '../utils/uuid';
import { calculateAchievementRarity } from '../utils/dataTransform';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Upsert an achievement with duplicate detection
 * Matches by user, game, and platform achievement ID
 */
export async function upsertAchievement(
  achievementData: Partial<Achievement>
): Promise<Achievement> {
  if (
    !achievementData.userId ||
    !achievementData.gameId ||
    !achievementData.platformAchievementId
  ) {
    throw new Error('userId, gameId, and platformAchievementId are required');
  }

  // Check if achievement already exists
  const existing = await db('achievements')
    .where({
      user_id: achievementData.userId,
      game_id: achievementData.gameId,
      platform_achievement_id: achievementData.platformAchievementId,
    })
    .first();

  if (existing) {
    // Achievement already unlocked, just return it
    return mapAchievement(existing);
  }

  // Create new achievement
  const achievementId = generateUUID();
  await db('achievements').insert({
    id: achievementId,
    user_id: achievementData.userId,
    game_id: achievementData.gameId,
    platform_achievement_id: achievementData.platformAchievementId,
    name: achievementData.name || 'Unknown Achievement',
    description: achievementData.description || '',
    icon_url: achievementData.iconUrl || null,
    unlocked_at: achievementData.unlockedAt || new Date(),
    rarity: achievementData.rarity || null,
    platform: achievementData.platform || 'steam',
  });

  const created = await db('achievements').where({ id: achievementId }).first();
  return mapAchievement(created);
}

/**
 * Get all achievements for a user
 */
export async function getUserAchievements(userId: string): Promise<Achievement[]> {
  const achievements = await db('achievements')
    .where({ user_id: userId })
    .orderBy('unlocked_at', 'desc');

  return achievements.map(mapAchievement);
}

/**
 * Get achievements for a specific game
 */
export async function getGameAchievements(userId: string, gameId: string): Promise<Achievement[]> {
  const achievements = await db('achievements')
    .where({ user_id: userId, game_id: gameId })
    .orderBy('unlocked_at', 'desc');

  return achievements.map(mapAchievement);
}

/**
 * Get achievement count by game
 */
export async function getUserAchievementCountByGame(
  userId: string
): Promise<Array<{ gameId: string; count: number }>> {
  const results = await db('achievements')
    .where({ user_id: userId })
    .select('game_id')
    .count('* as count')
    .groupBy('game_id');

  return results.map((row: any) => ({
    gameId: row.game_id,
    count: parseInt(row.count, 10),
  }));
}

/**
 * Get total achievement count for a user
 */
export async function getUserTotalAchievementCount(userId: string): Promise<number> {
  const result = await db('achievements').where({ user_id: userId }).count('* as count').first();

  return parseInt(result?.count || '0', 10);
}

/**
 * Get recent achievements for a user
 */
export async function getUserRecentAchievements(
  userId: string,
  limit: number = 10
): Promise<Achievement[]> {
  const achievements = await db('achievements')
    .where({ user_id: userId })
    .orderBy('unlocked_at', 'desc')
    .limit(limit);

  return achievements.map(mapAchievement);
}

/**
 * Update achievement rarity
 * This would typically be called periodically to update rarity based on global stats
 */
export async function updateAchievementRarity(
  achievementId: string,
  unlockedCount: number,
  totalUsers: number
): Promise<void> {
  const rarity = calculateAchievementRarity(unlockedCount, totalUsers);

  await db('achievements').where({ id: achievementId }).update({ rarity });
}

/**
 * Map database row to Achievement entity
 */
function mapAchievement(row: any): Achievement {
  return {
    id: row.id,
    userId: row.user_id,
    gameId: row.game_id,
    platformAchievementId: row.platform_achievement_id,
    name: row.name,
    description: row.description,
    iconUrl: row.icon_url,
    unlockedAt: row.unlocked_at,
    rarity: row.rarity,
    platform: row.platform,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
