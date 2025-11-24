import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  getPlaytimeAnalytics,
  getGamePlaytimeDistribution,
  getSpendingAnalytics,
  getAchievementAnalytics,
  getCrossPlatformAchievements,
  PlaytimeFilters,
  SpendingFilters,
  AchievementFilters,
} from '../services/analytics.service';
import { Platform } from '../types/entities';

const router = Router();

// All analytics routes require authentication
router.use(authenticate);

/**
 * GET /api/analytics/dashboard
 * Get dashboard summary stats
 */
router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    console.log('Fetching dashboard stats for user:', userId);

    // Import services dynamically to avoid circular dependencies
    const { getUserTotalPlaytime, getUserRecentSessions } = await import(
      '../services/session.service'
    );
    const { getUserTotalAchievementCount } = await import('../services/achievement.service');
    const { getUserGames, getGameById } = await import('../services/game.service');

    // Get total stats with individual error handling
    let totalPlaytime = 0;
    let totalAchievements = 0;
    let games: unknown[] = [];
    let recentSessions: unknown[] = [];

    try {
      totalPlaytime = await getUserTotalPlaytime(userId);
      console.log('Total playtime:', totalPlaytime);
    } catch (err) {
      console.error('Error getting playtime:', err);
    }

    try {
      totalAchievements = await getUserTotalAchievementCount(userId);
      console.log('Total achievements:', totalAchievements);
    } catch (err) {
      console.error('Error getting achievements:', err);
    }

    try {
      games = await getUserGames(userId);
      console.log('Total games:', games.length);
    } catch (err) {
      console.error('Error getting games:', err);
    }

    try {
      recentSessions = await getUserRecentSessions(userId, 5);
      console.log('Recent sessions:', recentSessions.length);
    } catch (err) {
      console.error('Error getting recent sessions:', err);
    }

    // Get recent games with playtime
    const recentGames = await Promise.all(
      recentSessions.map(async (session) => {
        try {
          const game = await getGameById(session.gameId);
          return {
            id: session.gameId,
            title: game?.title || 'Unknown Game',
            playtime: session.durationMinutes,
          };
        } catch (err) {
          console.error('Error getting game:', err);
          return {
            id: session.gameId,
            title: 'Unknown Game',
            playtime: session.durationMinutes,
          };
        }
      })
    );

    res.json({
      totalPlaytime,
      totalGames: games.length,
      totalAchievements,
      recentGames,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    if (error instanceof Error) {
      console.error('Error stack:', error.stack);
    }
    res
      .status(500)
      .json({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
  }
});

/**
 * GET /api/analytics/playtime
 * Get playtime analytics with optional filters
 * Query params:
 *   - platforms: comma-separated list of platforms
 *   - genres: comma-separated list of genres
 *   - startDate: ISO date string
 *   - endDate: ISO date string
 */
router.get('/playtime', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Parse filters from query params
    const filters: PlaytimeFilters = {};

    if (req.query.platforms) {
      filters.platforms = (req.query.platforms as string)
        .split(',')
        .map((p) => p.trim()) as Platform[];
    }

    if (req.query.genres) {
      filters.genres = (req.query.genres as string).split(',').map((g) => g.trim());
    }

    if (req.query.startDate) {
      filters.startDate = new Date(req.query.startDate as string);
    }

    if (req.query.endDate) {
      filters.endDate = new Date(req.query.endDate as string);
    }

    const analytics = await getPlaytimeAnalytics(userId, filters);

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error('Error fetching playtime analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch playtime analytics',
    });
  }
});

/**
 * GET /api/analytics/playtime/game/:gameId
 * Get playtime distribution for a specific game across platforms
 */
router.get('/playtime/game/:gameId', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { gameId } = req.params;

    const distribution = await getGamePlaytimeDistribution(userId, gameId);

    res.json({
      success: true,
      data: distribution,
    });
  } catch (error) {
    console.error('Error fetching game playtime distribution:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch game playtime distribution',
    });
  }
});

/**
 * GET /api/analytics/spending
 * Get spending analytics with optional filters
 * Query params:
 *   - platforms: comma-separated list of platforms
 *   - startDate: ISO date string
 *   - endDate: ISO date string
 */
router.get('/spending', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Parse filters from query params
    const filters: SpendingFilters = {};

    if (req.query.platforms) {
      filters.platforms = (req.query.platforms as string)
        .split(',')
        .map((p) => p.trim()) as Platform[];
    }

    if (req.query.startDate) {
      filters.startDate = new Date(req.query.startDate as string);
    }

    if (req.query.endDate) {
      filters.endDate = new Date(req.query.endDate as string);
    }

    const analytics = await getSpendingAnalytics(userId, filters);

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error('Error fetching spending analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch spending analytics',
    });
  }
});

/**
 * GET /api/analytics/achievements
 * Get achievement analytics with optional filters
 * Query params:
 *   - platforms: comma-separated list of platforms
 *   - gameId: specific game ID
 */
router.get('/achievements', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Parse filters from query params
    const filters: AchievementFilters = {};

    if (req.query.platforms) {
      filters.platforms = (req.query.platforms as string)
        .split(',')
        .map((p) => p.trim()) as Platform[];
    }

    if (req.query.gameId) {
      filters.gameId = req.query.gameId as string;
    }

    const analytics = await getAchievementAnalytics(userId, filters);

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error('Error fetching achievement analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch achievement analytics',
    });
  }
});

/**
 * GET /api/analytics/achievements/cross-platform/:gameId
 * Get cross-platform achievement matches for a specific game
 */
router.get('/achievements/cross-platform/:gameId', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { gameId } = req.params;

    const crossPlatformAchievements = await getCrossPlatformAchievements(userId, gameId);

    res.json({
      success: true,
      data: crossPlatformAchievements,
    });
  } catch (error) {
    console.error('Error fetching cross-platform achievements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch cross-platform achievements',
    });
  }
});

export default router;
