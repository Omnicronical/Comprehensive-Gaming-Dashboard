import axios from 'axios';
import { PlatformAdapter } from './PlatformAdapter';
import {
  TokenSet,
  RawGame,
  RawPlaytime,
  RawAchievement,
  RawPurchase,
  RawProfile,
  RateLimitConfig,

  /* eslint-disable @typescript-eslint/no-explicit-any */
} from '../../types/platform';
import { Game, GameSession, Achievement, Purchase } from '../../types/entities';
import { getRateLimiter } from '../../utils/rateLimiter';

/**
 * Steam platform adapter
 * Note: Steam uses OpenID for authentication, not OAuth2
 */
export class SteamAdapter extends PlatformAdapter {
  private apiKey: string;
  private rateLimiter: ReturnType<typeof getRateLimiter>;

  constructor() {
    super('steam');
    this.apiKey = process.env.STEAM_API_KEY || '';

    if (!this.apiKey) {
      console.warn('STEAM_API_KEY not configured');
    }

    this.rateLimiter = getRateLimiter('steam', this.getRateLimits());
  }

  // ============ Authentication Methods ============

  /**
   * Generate Steam OpenID authentication URL
   */
  getAuthUrl(redirectUri: string, state: string): string {
    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': `${redirectUri}?state=${state}`,
      'openid.realm': redirectUri.split('/callback')[0],
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
    });

    return `https://steamcommunity.com/openid/login?${params.toString()}`;
  }

  /**
   * Verify Steam OpenID response and extract Steam ID
   * Note: Steam doesn't use traditional OAuth tokens
   */
  async exchangeCode(code: string, _redirectUri: string): Promise<TokenSet> {
    // In Steam's case, the "code" is actually the full OpenID response
    // We need to verify it and extract the Steam ID
    console.log('Steam exchangeCode called');
    console.log('Code length:', code.length);
    console.log('Full code:', code);

    const steamId = this.extractSteamId(code);

    console.log('Extracted Steam ID:', steamId);

    if (!steamId) {
      console.error('Failed to extract Steam ID from URL');
      throw new Error('Invalid Steam OpenID response - could not extract Steam ID');
    }

    // Verify the Steam ID is valid (17 digits)
    if (!/^\d{17}$/.test(steamId)) {
      console.error('Invalid Steam ID format:', steamId);
      throw new Error('Invalid Steam ID format');
    }

    console.log('Successfully extracted and validated Steam ID:', steamId);

    // Steam doesn't have refresh tokens, we just store the Steam ID
    return {
      accessToken: steamId, // Store Steam ID as "access token"
      expiresAt: undefined, // Steam IDs don't expire
    };
  }

  /**
   * Steam doesn't have refresh tokens
   */
  async refreshToken(refreshToken: string): Promise<TokenSet> {
    // Steam IDs don't expire, just return the same "token"
    return {
      accessToken: refreshToken,
    };
  }

  // ============ Data Fetching Methods ============

  /**
   * Fetch user's owned games
   */
  async fetchGames(tokens: TokenSet): Promise<RawGame[]> {
    await this.rateLimiter.waitForToken('fetchGames');

    const steamId = tokens.accessToken;
    const url = 'https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/';

    try {
      const response = await axios.get(url, {
        params: {
          key: this.apiKey,
          steamid: steamId,
          include_appinfo: 1,
          include_played_free_games: 1,
        },
      });

      return response.data.response.games || [];
    } catch (error) {
      console.error('Error fetching Steam games:', error);
      throw new Error('Failed to fetch games from Steam');
    }
  }

  /**
   * Fetch playtime data (included in games response)
   */
  async fetchPlaytime(tokens: TokenSet): Promise<RawPlaytime[]> {
    const games = await this.fetchGames(tokens);

    return games.map((game: any) => ({
      gameId: game.appid.toString(),
      minutes: game.playtime_forever || 0,
      lastPlayed: game.rtime_last_played ? new Date(game.rtime_last_played * 1000) : undefined,
    }));
  }

  /**
   * Fetch achievements for a specific game
   */
  async fetchAchievements(tokens: TokenSet, gameId: string): Promise<RawAchievement[]> {
    await this.rateLimiter.waitForToken('fetchAchievements');

    const steamId = tokens.accessToken;
    const url = 'https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/';

    try {
      const response = await axios.get(url, {
        params: {
          key: this.apiKey,
          steamid: steamId,
          appid: gameId,
        },
      });

      const achievements = response.data.playerstats?.achievements || [];

      return achievements
        .filter((ach: any) => ach.achieved === 1)
        .map((ach: any) => ({
          id: ach.apiname,
          name: ach.name || ach.apiname,
          description: ach.description || '',
          unlocked: true,
          unlockedAt: ach.unlocktime ? new Date(ach.unlocktime * 1000) : new Date(),
        }));
    } catch (error) {
      // Game might not have achievements or user hasn't played it
      return [];
    }
  }

  /**
   * Steam doesn't provide purchase history via API
   */
  async fetchPurchases(_tokens: TokenSet): Promise<RawPurchase[]> {
    // Steam API doesn't expose purchase history
    return [];
  }

  /**
   * Fetch user profile
   */
  async fetchProfile(tokens: TokenSet): Promise<RawProfile> {
    await this.rateLimiter.waitForToken('fetchProfile');

    const steamId = tokens.accessToken;
    const url = 'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/';

    try {
      const response = await axios.get(url, {
        params: {
          key: this.apiKey,
          steamids: steamId,
        },
      });

      const player = response.data.response.players[0];

      if (!player) {
        throw new Error('Steam profile not found');
      }

      return {
        id: player.steamid,
        username: player.personaname,
        avatarUrl: player.avatarfull,
      };
    } catch (error) {
      console.error('Error fetching Steam profile:', error);
      throw new Error('Failed to fetch Steam profile');
    }
  }

  // ============ Rate Limiting ============

  getRateLimits(): RateLimitConfig {
    return {
      requestsPerMinute: 20,
      requestsPerHour: 1000,
      requestsPerDay: 100000,
    };
  }

  // ============ Data Transformation Methods ============

  transformGame(raw: RawGame): Partial<Game> {
    const game = raw as any;

    return {
      title: game.name,
      normalizedTitle: this.normalizeTitle(game.name),
      platforms: ['steam'],
      genres: [], // Steam API doesn't include genres in owned games
      coverImageUrl: game.img_icon_url
        ? `https://media.steampowered.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg`
        : null,
      metadata: {
        steamAppId: game.appid.toString(),
      },
    };
  }

  transformSession(raw: RawPlaytime, gameId: string, userId: string): Partial<GameSession> {
    const playtime = raw as any;

    return {
      userId,
      gameId,
      platform: 'steam',
      durationMinutes: playtime.minutes || 0,
      startTime: playtime.lastPlayed || new Date(),
      endTime: playtime.lastPlayed || new Date(),
    };
  }

  transformAchievement(raw: RawAchievement, gameId: string, userId: string): Partial<Achievement> {
    return {
      userId,
      gameId,
      platformAchievementId: raw.id,
      name: raw.name,
      description: raw.description,
      iconUrl: raw.iconUrl || null,
      unlockedAt: raw.unlockedAt || new Date(),
      rarity: raw.rarity || null,
      platform: 'steam',
    };
  }

  transformPurchase(_raw: RawPurchase, _userId: string): Partial<Purchase> {
    // Steam doesn't provide purchase data
    throw new Error('Steam does not support purchase history');
  }

  // ============ Helper Methods ============

  /**
   * Extract Steam ID from OpenID response
   */
  private extractSteamId(openIdResponse: string): string | null {
    try {
      // Parse the URL to get query parameters
      const url = new URL(openIdResponse);

      // Get the claimed_id parameter which contains the Steam ID
      const claimedId = url.searchParams.get('openid.claimed_id');

      if (claimedId) {
        // Extract Steam ID from the claimed_id URL
        // Format: https://steamcommunity.com/openid/id/76561198173190555
        const idMatch = claimedId.match(/\/id\/(\d{17})/);
        if (idMatch) {
          console.log('Extracted Steam ID from claimed_id:', idMatch[1]);
          return idMatch[1];
        }
      }

      // Fallback: try identity parameter
      const identity = url.searchParams.get('openid.identity');
      if (identity) {
        const idMatch = identity.match(/\/id\/(\d{17})/);
        if (idMatch) {
          console.log('Extracted Steam ID from identity:', idMatch[1]);
          return idMatch[1];
        }
      }

      console.error('Could not extract Steam ID from URL parameters');
      console.error('claimed_id:', claimedId);
      console.error('identity:', identity);
      return null;
    } catch (error) {
      console.error('Error parsing OpenID response URL:', error);
      return null;
    }
  }
}
