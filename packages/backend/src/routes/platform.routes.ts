import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  getPlatformAuthUrl,
  linkPlatformAccount,
  getUserPlatformAccounts,
  disconnectPlatformAccount,
  deletePlatformAccount,
} from '../services/platform.service';
import { Platform } from '../types/entities';
import { generateToken } from '../utils/crypto';

const router = Router();

// All platform routes require authentication
router.use(authenticate);

/**
 * GET /api/platforms
 * Get user's linked platform accounts
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const accounts = await getUserPlatformAccounts(req.user.userId);

    // Don't send tokens to client
    const sanitized = accounts.map((account) => ({
      id: account.id,
      platform: account.platform,
      platformUsername: account.platformUsername,
      isActive: account.isActive,
      lastSyncAt: account.lastSyncAt,
      syncStatus: account.syncStatus,
      syncError: account.syncError,
      createdAt: account.createdAt,
    }));

    res.json(sanitized);
  } catch (error) {
    console.error('Error fetching platform accounts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/platforms/:platform/auth-url
 * Get OAuth authorization URL for a platform
 */
router.get('/:platform/auth-url', async (req: Request, res: Response) => {
  try {
    const platform = req.params.platform as Platform;

    // Validate platform
    const validPlatforms: Platform[] = ['steam', 'psn', 'xbox', 'riot', 'epic', 'ubisoft', 'nintendo'];
    if (!validPlatforms.includes(platform)) {
      res.status(400).json({ error: 'Invalid platform' });
      return;
    }

    // Generate state token for CSRF protection
    const state = generateToken(16);

    // Store state in session or database (for production)
    // For now, we'll just return it and expect it back

    const redirectUri = `${process.env.FRONTEND_URL}/platforms/callback`;
    const authUrl = getPlatformAuthUrl(platform, redirectUri, state);

    res.json({
      authUrl,
      state,
    });
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/platforms/:platform/callback
 * Handle OAuth callback and link platform account
 */
router.post('/:platform/callback', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const platform = req.params.platform as Platform;
    const { code, state } = req.body;

    console.log('=== Platform callback received ===');
    console.log('Platform:', platform);
    console.log('Code length:', code?.length || 0);
    console.log('Code preview:', code?.substring(0, 150) || 'empty');
    console.log('State:', state);
    console.log('User ID:', req.user.userId);

    if (!code) {
      console.error('No code provided in request body');
      res.status(400).json({ error: 'Authorization code required' });
      return;
    }

    // In production, verify state token here

    const redirectUri = `${process.env.FRONTEND_URL}/platforms/callback`;
    console.log('Redirect URI:', redirectUri);
    console.log('Attempting to link platform account...');
    
    const account = await linkPlatformAccount(req.user.userId, platform, code, redirectUri);

    console.log('Platform account linked successfully!');
    console.log('Account ID:', account.id);
    console.log('Platform username:', account.platformUsername);

    // Trigger initial sync (non-blocking, don't wait for Redis)
    console.log('Creating initial sync job...');
    const { createSyncJob } = await import('../services/sync.service');
    createSyncJob(req.user.userId, account.id, platform, 'full')
      .then(() => console.log('Sync job created'))
      .catch((err) => console.error('Failed to create sync job (Redis may not be running):', err.message));

    // Don't send tokens to client
    const sanitized = {
      id: account.id,
      platform: account.platform,
      platformUsername: account.platformUsername,
      isActive: account.isActive,
      lastSyncAt: account.lastSyncAt,
      syncStatus: account.syncStatus,
      createdAt: account.createdAt,
    };

    console.log('Sending success response');
    res.json(sanitized);
  } catch (error) {
    console.error('=== Error linking platform account ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

/**
 * DELETE /api/platforms/:platform/disconnect
 * Disconnect platform account (soft delete)
 */
router.delete('/:platform/disconnect', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const platform = req.params.platform as Platform;
    await disconnectPlatformAccount(req.user.userId, platform);

    res.json({ message: 'Platform account disconnected' });
  } catch (error) {
    console.error('Error disconnecting platform:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/platforms/:platform
 * Delete platform account and all associated data
 */
router.delete('/:platform', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const platform = req.params.platform as Platform;
    await deletePlatformAccount(req.user.userId, platform);

    res.json({ message: 'Platform account deleted' });
  } catch (error) {
    console.error('Error deleting platform:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
