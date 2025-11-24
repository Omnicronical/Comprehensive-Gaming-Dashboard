import db from '../db/connection';
import { getAdapter } from './platform.service';
import { generateUUID } from '../utils/uuid';
import { Platform, SyncJob as SyncJobEntity } from '../types/entities';
import { addSyncJob, SyncJobData } from './queue/syncQueue';
import { Job } from 'bull';

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

/**
 * Create and queue a sync job
 */
export async function createSyncJob(
  userId: string,
  platformAccountId: string,
  platform: Platform,
  syncType: 'full' | 'incremental' = 'full'
): Promise<SyncJobEntity> {
  // Create sync job record
  const jobId = generateUUID();
  await db('sync_jobs').insert({
    id: jobId,
    user_id: userId,
    platform_account_id: platformAccountId,
    status: 'pending',
    sync_type: syncType,
    items_synced: 0,
    errors: JSON.stringify([]),
    retry_count: 0,
  });

  const job = await db('sync_jobs').where({ id: jobId }).first();

  // Add to queue
  const queueJob: SyncJobData = {
    userId,
    platformAccountId,
    platform,
    syncType,
  };

  await addSyncJob(queueJob);

  return mapSyncJob(job);
}

/**
 * Process a sync job
 */
export async function processSyncJob(job: Job<SyncJobData>): Promise<void> {
  const { userId, platformAccountId, platform, syncType } = job.data;

  console.log(`Processing sync job for user ${userId}, platform ${platform}`);

  // Find the sync job record
  const syncJob = await db('sync_jobs')
    .where({ platform_account_id: platformAccountId })
    .orderBy('created_at', 'desc')
    .first();

  if (!syncJob) {
    throw new Error('Sync job not found');
  }

  try {
    // Update status to running
    await db('sync_jobs').where({ id: syncJob.id }).update({
      status: 'running',
      started_at: db.fn.now(),
    });

    // Get platform account with tokens
    const platformAccount = await db('platform_accounts').where({ id: platformAccountId }).first();

    if (!platformAccount) {
      throw new Error('Platform account not found');
    }

    // Get adapter
    const adapter = getAdapter(platform);

    // Decrypt tokens
    const tokens = adapter.decryptTokenSet({
      accessToken: platformAccount.access_token,
      refreshToken: platformAccount.refresh_token,
      expiresAt: platformAccount.token_expires_at,
    });

    let itemsSynced = 0;

    // Sync games
    const rawGames = await adapter.fetchGames(tokens);
    console.log(`Fetched ${rawGames.length} games from ${platform}`);

    for (const rawGame of rawGames) {
      await syncGame(adapter, rawGame, userId, platformAccountId);
      itemsSynced++;
    }

    // Sync playtime
    const rawPlaytime = await adapter.fetchPlaytime(tokens);
    console.log(`Fetched playtime for ${rawPlaytime.length} games from ${platform}`);

    for (const playtime of rawPlaytime) {
      await syncPlaytime(adapter, playtime, userId, platformAccountId);
      itemsSynced++;
    }

    // Sync achievements (for games that support them)
    console.log('Syncing achievements...');
    const gamesList = await db('games');
    let achievementCount = 0;

    for (const game of gamesList.slice(0, 10)) {
      // Limit to first 10 games to avoid rate limits
      try {
        const gameMetadata =
          typeof game.metadata === 'string' ? JSON.parse(game.metadata) : game.metadata;
        const platformGameId = gameMetadata[`${platform}AppId`];

        if (platformGameId) {
          const rawAchievements = await adapter.fetchAchievements(tokens, platformGameId);

          for (const rawAch of rawAchievements) {
            await syncAchievement(adapter, rawAch, game.id, userId);
            achievementCount++;
          }
        }
      } catch (error) {
        // Game might not have achievements, skip
        console.log(`Skipping achievements for game ${game.title}`);
      }
    }

    console.log(`Synced ${achievementCount} achievements`);
    itemsSynced += achievementCount;

    // Update sync job as completed
    await db('sync_jobs').where({ id: syncJob.id }).update({
      status: 'completed',
      completed_at: db.fn.now(),
      items_synced: itemsSynced,
    });

    // Update platform account sync status
    await db('platform_accounts').where({ id: platformAccountId }).update({
      last_sync_at: db.fn.now(),
      sync_status: 'idle',
      sync_error: null,
    });

    console.log(`Sync completed: ${itemsSynced} items synced`);
  } catch (error) {
    console.error('Sync job failed:', error);

    // Get current errors
    const currentJob = await db('sync_jobs').where({ id: syncJob.id }).first();
    const errors = JSON.parse(currentJob.errors || '[]');

    errors.push({
      timestamp: new Date().toISOString(),
      message: error instanceof Error ? error.message : 'Unknown error',
    });

    // Update sync job as failed
    await db('sync_jobs')
      .where({ id: syncJob.id })
      .update({
        status: 'failed',
        completed_at: db.fn.now(),
        errors: JSON.stringify(errors),
        retry_count: currentJob.retry_count + 1,
      });

    // Update platform account sync status
    await db('platform_accounts')
      .where({ id: platformAccountId })
      .update({
        sync_status: 'error',
        sync_error: error instanceof Error ? error.message : 'Unknown error',
      });

    throw error;
  }
}

/**
 * Sync a game to the database
 */
async function syncGame(
  adapter: any,
  rawGame: any,
  userId: string,
  platformAccountId: string
): Promise<string> {
  const { upsertGame } = await import('./game.service');
  const gameData = adapter.transformGame(rawGame);

  const game = await upsertGame(gameData);
  return game.id;
}

/**
 * Sync playtime to the database
 */
async function syncPlaytime(
  adapter: any,
  rawPlaytime: any,
  userId: string,
  platformAccountId: string
): Promise<void> {
  const { upsertGameSession } = await import('./session.service');

  // Find game by platform-specific ID
  const platformGameId = rawPlaytime.gameId;
  const metadataKey = `${adapter.getPlatform()}AppId`;

  const game = await db('games')
    .whereRaw(`JSON_EXTRACT(metadata, '$.${metadataKey}') = ?`, [platformGameId])
    .first();

  if (!game) {
    console.warn(`Game not found for platform ID: ${platformGameId}`);
    return;
  }

  const sessionData = adapter.transformSession(rawPlaytime, game.id, userId);

  await upsertGameSession({
    userId,
    gameId: game.id,
    platform: adapter.getPlatform(),
    durationMinutes: sessionData.durationMinutes,
    startTime: sessionData.startTime,
    endTime: sessionData.endTime,
  });
}

/**
 * Get sync job status
 */
export async function getSyncJobStatus(jobId: string): Promise<SyncJobEntity | null> {
  const job = await db('sync_jobs').where({ id: jobId }).first();

  if (!job) {
    return null;
  }

  return mapSyncJob(job);
}

/**
 * Get sync jobs for a user
 */
export async function getUserSyncJobs(
  userId: string,
  limit: number = 10
): Promise<SyncJobEntity[]> {
  const jobs = await db('sync_jobs')
    .where({ user_id: userId })
    .orderBy('created_at', 'desc')
    .limit(limit);

  return jobs.map(mapSyncJob);
}

/**
 * Trigger immediate sync for a platform account
 * Processes sync immediately without queue (for development without Redis)
 */
export async function triggerSync(
  userId: string,
  platformAccountId: string
): Promise<SyncJobEntity> {
  const platformAccount = await db('platform_accounts')
    .where({ id: platformAccountId, user_id: userId })
    .first();

  if (!platformAccount) {
    throw new Error('Platform account not found');
  }

  // Create sync job record
  const jobId = generateUUID();
  await db('sync_jobs').insert({
    id: jobId,
    user_id: userId,
    platform_account_id: platformAccountId,
    status: 'pending',
    sync_type: 'full',
    items_synced: 0,
    errors: JSON.stringify([]),
    retry_count: 0,
  });

  const job = await db('sync_jobs').where({ id: jobId }).first();

  // Process sync immediately (without queue for development)
  const syncJobData: SyncJobData = {
    userId,
    platformAccountId,
    platform: platformAccount.platform,
    syncType: 'full',
  };

  // Process in background without blocking
  processSyncJob({ data: syncJobData } as Job<SyncJobData>)
    .then(() => console.log('Sync completed successfully'))
    .catch((err) => console.error('Sync failed:', err));

  return mapSyncJob(job);
}

/**
 * Sync an achievement to the database
 */
async function syncAchievement(
  adapter: any,
  rawAchievement: any,
  gameId: string,
  userId: string
): Promise<void> {
  const { upsertAchievement } = await import('./achievement.service');
  const achievementData = adapter.transformAchievement(rawAchievement, gameId, userId);

  await upsertAchievement(achievementData);
}

/**
 * Map database row to SyncJob entity
 */
function mapSyncJob(row: any): SyncJobEntity {
  return {
    id: row.id,
    userId: row.user_id,
    platformAccountId: row.platform_account_id,
    status: row.status,
    syncType: row.sync_type,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    itemsSynced: row.items_synced,
    errors: typeof row.errors === 'string' ? JSON.parse(row.errors) : row.errors,
    retryCount: row.retry_count,
    nextRetryAt: row.next_retry_at,
    createdAt: row.created_at,
  };
}
