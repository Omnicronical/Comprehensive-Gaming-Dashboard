import db from '../db/connection';
import { GameSession, Platform } from '../types/entities';
import { generateUUID } from '../utils/uuid';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Upsert a game session
 * Creates or updates session based on user, game, platform, and time
 */
export async function upsertGameSession(sessionData: Partial<GameSession>): Promise<GameSession> {
  if (!sessionData.userId || !sessionData.gameId || !sessionData.platform) {
    throw new Error('userId, gameId, and platform are required');
  }

  // Check if a session already exists for this user/game/platform
  const existing = await db('game_sessions')
    .where({
      user_id: sessionData.userId,
      game_id: sessionData.gameId,
      platform: sessionData.platform,
    })
    .first();

  if (existing) {
    // Update existing session
    await db('game_sessions')
      .where({ id: existing.id })
      .update({
        duration_minutes: sessionData.durationMinutes || existing.duration_minutes,
        start_time: sessionData.startTime || existing.start_time,
        end_time: sessionData.endTime || existing.end_time,
        updated_at: db.fn.now(),
      });

    const updated = await db('game_sessions').where({ id: existing.id }).first();
    return mapGameSession(updated);
  } else {
    // Create new session
    const sessionId = generateUUID();

    await db('game_sessions').insert({
      id: sessionId,
      user_id: sessionData.userId,
      game_id: sessionData.gameId,
      platform: sessionData.platform,
      duration_minutes: sessionData.durationMinutes || 0,
      start_time: sessionData.startTime || new Date(),
      end_time: sessionData.endTime || new Date(),
    });

    const created = await db('game_sessions').where({ id: sessionId }).first();
    return mapGameSession(created);
  }
}

/**
 * Get total playtime for a user
 */
export async function getUserTotalPlaytime(userId: string): Promise<number> {
  const result = await db('game_sessions')
    .where({ user_id: userId })
    .sum('duration_minutes as total');

  return result[0]?.total || 0;
}

/**
 * Get playtime by game for a user
 */
export async function getUserPlaytimeByGame(
  userId: string
): Promise<Array<{ gameId: string; totalMinutes: number }>> {
  const results = await db('game_sessions')
    .where({ user_id: userId })
    .select('game_id')
    .sum('duration_minutes as total')
    .groupBy('game_id');

  return results.map((row: any) => ({
    gameId: row.game_id,
    totalMinutes: row.total || 0,
  }));
}

/**
 * Get playtime by platform for a user
 */
export async function getUserPlaytimeByPlatform(
  userId: string
): Promise<Array<{ platform: Platform; totalMinutes: number }>> {
  const results = await db('game_sessions')
    .where({ user_id: userId })
    .select('platform')
    .sum('duration_minutes as total')
    .groupBy('platform');

  return results.map((row: any) => ({
    platform: row.platform,
    totalMinutes: row.total || 0,
  }));
}

/**
 * Get recent sessions for a user
 */
export async function getUserRecentSessions(
  userId: string,
  limit: number = 10
): Promise<GameSession[]> {
  const sessions = await db('game_sessions')
    .where({ user_id: userId })
    .orderBy('start_time', 'desc')
    .limit(limit);

  return sessions.map(mapGameSession);
}

/**
 * Map database row to GameSession entity
 */
function mapGameSession(row: any): GameSession {
  return {
    id: row.id,
    userId: row.user_id,
    gameId: row.game_id,
    platform: row.platform,
    platformAccountId: row.platform_account_id,
    platformSessionId: row.platform_session_id,
    durationMinutes: row.duration_minutes,
    startTime: row.start_time,
    endTime: row.end_time,
    inGameStats: row.in_game_stats ? JSON.parse(row.in_game_stats) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
