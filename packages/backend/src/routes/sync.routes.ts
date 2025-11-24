import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { triggerSync, getSyncJobStatus, getUserSyncJobs } from '../services/sync.service';
import { getJobCounts } from '../services/queue/syncQueue';

const router = Router();

// All sync routes require authentication
router.use(authenticate);

/**
 * POST /api/sync/trigger
 * Trigger a sync for a platform account
 */
router.post('/trigger', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { platformAccountId } = req.body;

    if (!platformAccountId) {
      res.status(400).json({ error: 'Platform account ID required' });
      return;
    }

    const syncJob = await triggerSync(req.user.userId, platformAccountId);

    res.json({
      jobId: syncJob.id,
      status: syncJob.status,
      message: 'Sync job created successfully',
    });
  } catch (error) {
    console.error('Error triggering sync:', error);
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

/**
 * GET /api/sync/status/:jobId
 * Get sync job status
 */
router.get('/status/:jobId', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { jobId } = req.params;
    const syncJob = await getSyncJobStatus(jobId);

    if (!syncJob) {
      res.status(404).json({ error: 'Sync job not found' });
      return;
    }

    // Verify job belongs to user
    if (syncJob.userId !== req.user.userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.json({
      jobId: syncJob.id,
      status: syncJob.status,
      syncType: syncJob.syncType,
      startedAt: syncJob.startedAt,
      completedAt: syncJob.completedAt,
      itemsSynced: syncJob.itemsSynced,
      errors: syncJob.errors,
      retryCount: syncJob.retryCount,
    });
  } catch (error) {
    console.error('Error fetching sync status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/sync/history
 * Get user's sync job history
 */
router.get('/history', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const limit = parseInt(req.query.limit as string) || 10;
    const jobs = await getUserSyncJobs(req.user.userId, limit);

    res.json(jobs);
  } catch (error) {
    console.error('Error fetching sync history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/sync/queue-stats
 * Get queue statistics
 */
router.get('/queue-stats', async (_req: Request, res: Response) => {
  try {
    const counts = await getJobCounts();

    res.json({
      waiting: counts.waiting,
      active: counts.active,
      completed: counts.completed,
      failed: counts.failed,
      delayed: counts.delayed,
    });
  } catch (error) {
    console.error('Error fetching queue stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
