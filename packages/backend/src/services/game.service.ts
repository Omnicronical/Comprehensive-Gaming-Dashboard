import db from '../db/connection';
import { Game } from '../types/entities';
import { generateUUID } from '../utils/uuid';
import { normalizeGameTitle } from '../utils/dataTransform';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Upsert a game entity with deduplication
 * Matches games by normalized title to handle cross-platform games
 */
export async function upsertGame(gameData: Partial<Game>): Promise<Game> {
  if (!gameData.title) {
    throw new Error('Game title is required');
  }

  const normalizedTitle = normalizeGameTitle(gameData.title);

  // Check if game already exists by normalized title
  const existing = await db('games').where({ normalized_title: normalizedTitle }).first();

  if (existing) {
    // Update existing game - merge platforms and metadata
    const updatedPlatforms = Array.from(
      new Set([...existing.platforms, ...(gameData.platforms || [])])
    );

    const updatedMetadata = {
      ...existing.metadata,
      ...gameData.metadata,
    };

    await db('games')
      .where({ id: existing.id })
      .update({
        platforms: JSON.stringify(updatedPlatforms),
        genres: gameData.genres ? JSON.stringify(gameData.genres) : existing.genres,
        cover_image_url: gameData.coverImageUrl || existing.cover_image_url,
        metadata: JSON.stringify(updatedMetadata),
        updated_at: new Date(),
      });

    const updated = await db('games').where({ id: existing.id }).first();
    return mapGame(updated);
  }

  // Create new game
  const gameId = generateUUID();
  await db('games').insert({
    id: gameId,
    title: gameData.title,
    normalized_title: normalizedTitle,
    platforms: JSON.stringify(gameData.platforms || []),
    genres: JSON.stringify(gameData.genres || []),
    cover_image_url: gameData.coverImageUrl || null,
    metadata: JSON.stringify(gameData.metadata || {}),
  });

  const created = await db('games').where({ id: gameId }).first();
  return mapGame(created);
}

/**
 * Get game by ID
 */
export async function getGameById(gameId: string): Promise<Game | null> {
  const game = await db('games').where({ id: gameId }).first();
  return game ? mapGame(game) : null;
}

/**
 * Get game by normalized title (for cross-platform matching)
 */
export async function getGameByNormalizedTitle(title: string): Promise<Game | null> {
  const normalizedTitle = normalizeGameTitle(title);
  const game = await db('games').where({ normalized_title: normalizedTitle }).first();
  return game ? mapGame(game) : null;
}

/**
 * Get all games for a user (via their game sessions)
 */
export async function getUserGames(userId: string): Promise<Game[]> {
  // Get all game sessions for this user
  const sessions = await db('game_sessions').where({ user_id: userId });

  // Get unique game IDs
  const gameIds = [...new Set(sessions.map((s: any) => s.game_id))];

  // Get all games with those IDs
  const games = await db('games');
  const userGames = games.filter((g: any) => gameIds.includes(g.id));

  return userGames.map(mapGame);
}

/**
 * Search games by title
 */
export async function searchGames(query: string, limit: number = 50): Promise<Game[]> {
  const normalizedQuery = normalizeGameTitle(query);

  const games = await db('games')
    .where('normalized_title', 'like', `%${normalizedQuery}%`)
    .orWhere('title', 'like', `%${query}%`)
    .limit(limit);

  return games.map(mapGame);
}

/**
 * Map database row to Game entity
 */
function mapGame(row: any): Game {
  return {
    id: row.id,
    title: row.title,
    normalizedTitle: row.normalized_title,
    platforms: JSON.parse(row.platforms || '[]'),
    genres: JSON.parse(row.genres || '[]'),
    coverImageUrl: row.cover_image_url,
    metadata: JSON.parse(row.metadata || '{}'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
