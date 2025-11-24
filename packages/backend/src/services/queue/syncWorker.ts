import syncQueue from './syncQueue';
import { processSyncJob } from '../sync.service';
import { Job } from 'bull';
import { SyncJobData } from './syncQueue';

/**
 * Start the sync worker
 */
export function startSyncWorker(): void {
  console.log('🔄 Starting sync worker...');

  // Process sync jobs
  syncQueue.process(async (job: Job<SyncJobData>) => {
    console.log(`Processing job ${job.id}:`, job.data);

    try {
      await processSyncJob(job);
      console.log(`Job ${job.id} completed successfully`);
    } catch (error) {
      console.error(`Job ${job.id} failed:`, error);
      throw error; // Re-throw to trigger retry
    }
  });

  console.log('✅ Sync worker started');
}

/**
 * Stop the sync worker
 */
export async function stopSyncWorker(): Promise<void> {
  console.log('Stopping sync worker...');
  await syncQueue.close();
  console.log('Sync worker stopped');
}
