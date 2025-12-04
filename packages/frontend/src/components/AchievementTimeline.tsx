import { useEffect, useState } from 'react';
import api from '../utils/api';
import { Platform } from '../types/entities';

interface Achievement {
  id: string;
  name: string;
  gameTitle: string;
  platform: string;
  unlockedAt: string;
  rarity: number | null;
}

interface GameOption {
  gameId: string;
  gameTitle: string;
}

interface AchievementTimelineProps {
  className?: string;
}

export default function AchievementTimeline({ className = '' }: AchievementTimelineProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [games, setGames] = useState<GameOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');

  // Available platforms
  const platforms: Platform[] = ['steam', 'psn', 'xbox', 'riot', 'epic', 'ubisoft', 'nintendo'];

  useEffect(() => {
    loadAchievements();
  }, [selectedGame, selectedPlatform]);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (selectedPlatform !== 'all') {
        params.append('platforms', selectedPlatform);
      }
      if (selectedGame !== 'all') {
        params.append('gameId', selectedGame);
      }

      const response = await api.get<{
        success: boolean;
        data: {
          recent: Achievement[];
          byGame: Array<{
            gameId: string;
            gameTitle: string;
            count: number;
          }>;
        };
      }>(`/api/analytics/achievements?${params.toString()}`);

      setAchievements(response.data.data.recent);

      // Extract unique games for filter dropdown (only on initial load)
      if (selectedGame === 'all' && selectedPlatform === 'all') {
        const gameOptions = response.data.data.byGame.map((game) => ({
          gameId: game.gameId,
          gameTitle: game.gameTitle,
        }));
        setGames(gameOptions);
      }
    } catch (err) {
      console.error('Failed to load achievements:', err);
      setError('Failed to load achievements');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRarityColor = (rarity: number | null): string => {
    if (!rarity) return 'bg-gray-500';
    if (rarity >= 50) return 'bg-green-500';
    if (rarity >= 20) return 'bg-blue-500';
    if (rarity >= 5) return 'bg-purple-500';
    return 'bg-amber-500';
  };

  const getRarityLabel = (rarity: number | null): string => {
    if (!rarity) return 'Unknown';
    if (rarity >= 50) return 'Common';
    if (rarity >= 20) return 'Uncommon';
    if (rarity >= 5) return 'Rare';
    return 'Very Rare';
  };

  const handleGameFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedGame(e.target.value);
  };

  const handlePlatformFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPlatform(e.target.value);
  };

  if (loading) {
    return (
      <div className={`glass-card p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4">Achievement Timeline</h3>
        <div className="h-96 flex items-center justify-center">
          <div className="animate-pulse text-white/50">Loading achievements...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`glass-card p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4">Achievement Timeline</h3>
        <div className="h-96 flex items-center justify-center">
          <div className="text-red-400">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`glass-card p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h3 className="text-xl font-bold text-white">Achievement Timeline</h3>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {/* Platform filter */}
          <select
            value={selectedPlatform}
            onChange={handlePlatformFilterChange}
            className="px-3 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
          >
            <option value="all">All Platforms</option>
            {platforms.map((platform) => (
              <option key={platform} value={platform} className="bg-gray-800">
                {platform.toUpperCase()}
              </option>
            ))}
          </select>

          {/* Game filter */}
          <select
            value={selectedGame}
            onChange={handleGameFilterChange}
            className="px-3 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            disabled={games.length === 0}
          >
            <option value="all">All Games</option>
            {games.map((game) => (
              <option key={game.gameId} value={game.gameId} className="bg-gray-800">
                {game.gameTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      {achievements.length === 0 ? (
        <div className="h-96 flex items-center justify-center">
          <div className="text-white/50">
            {selectedGame !== 'all' || selectedPlatform !== 'all'
              ? 'No achievements found with current filters'
              : 'No achievements unlocked yet'}
          </div>
        </div>
      ) : (
        <>
          <div className="text-white/70 text-sm mb-4">
            {achievements.length} achievement{achievements.length !== 1 ? 's' : ''}
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="relative pl-8 pb-4 border-l-2 border-white/20 last:border-l-0 last:pb-0"
              >
                {/* Timeline dot */}
                <div className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full bg-purple-500 border-2 border-white/20" />

                {/* Achievement card */}
                <div className="glass-card p-4 hover:bg-white/10 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h4 className="text-white font-semibold">{achievement.name}</h4>
                      <p className="text-white/60 text-sm">{achievement.gameTitle}</p>
                    </div>
                    {achievement.rarity !== null && (
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium text-white ${getRarityColor(achievement.rarity)}`}
                      >
                        {getRarityLabel(achievement.rarity)}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-white/50 capitalize">{achievement.platform}</span>
                    <span className="text-white/50">{formatDate(achievement.unlockedAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
