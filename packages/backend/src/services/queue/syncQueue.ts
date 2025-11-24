import Bull, { Queue, Job } from 'bull';
import { Platform } from '../../types/entities';

export interface SyncJobData {
  userId: string;
  platformAccountId: string;
  platform: Platform;
  syncType: 'full' | 'incremental';
}

// Create sync queue (with or without Redis)
const redisConfig = process.env.REDIS_URL
  ? process.env.REDIS_URL
  : process.env.REDIS_HOST
    ? {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT || '6379'),
      }
    : undefined;

const syncQueue: Queue<SyncJobData> = new Bull('sync-jobs', redisConfig || 'redis://localhost:6379', {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000, // Start with 2 seconds
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 500, // Keep last 500 failed jobs
  },
});

// Queue event handlers
syncQueue.on('error', (error) => {
  console.error('Queue error:', error);
});

syncQueue.on('failed', (job: Job<SyncJobData>, error: Error) => {
  console.error(`Job ${job.id} failed:`, error.message);
});

syncQueue.on('completed', (job: Job<SyncJobData>) => {
  console.log(`Job ${job.id} completed successfully`);
});

syncQueue.on('stalled', (job: Job<SyncJobData>) => {
  console.warn(`Job ${job.id} stalled`);
});

/**
 * Add a sync job to the queue
 */
export async function addSyncJob(data: SyncJobData, priority: number = 0): Promise<Job<SyncJobData>> {
  return syncQueue.add(data, {
    priority, // Lower number = higher priority
    jobId: `${data.platformAccountId}-${Date.now()}`, // Unique job ID
  });
}

/**
 * Get job by ID
 */
export async function getJob(jobId: string): Promise<Job<SyncJobData> | null> {
  return syncQueue.getJob(jobId);
}

/**
 * Get job counts
 */
export async function getJobCounts() {
  return syncQueue.getJobCounts();
}

/**
 * Clean old jobs
 */
export async function cleanOldJobs(grace: number = 24 * 60 * 60 * 1000): Promise<void> {
  await syncQueue.clean(grace, 'completed');
  await syncQueue.clean(grace, 'failed');
}

/**
 * Pause queue
 */
export async function pauseQueue(): Promise<void> {
  await syncQueue.pause();
}

/**
 * Resume queue
 */
export async function resumeQueue(): Promise<void> {
  await syncQueue.resume();
}

/**
 * Close queue connection
 */
export async function closeQueue(): Promise<void> {
  await syncQueue.close();
}

export default syncQueue;
