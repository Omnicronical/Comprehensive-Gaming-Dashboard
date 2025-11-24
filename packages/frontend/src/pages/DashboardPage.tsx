import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { usePlatformStore } from '../store/platformStore';
import api from '../utils/api';
import PlaytimePieChart from '../components/PlaytimePieChart';

interface DashboardData {
  totalPlaytime: number;
  totalGames: number;
  totalAchievements: number;
  recentGames: Array<{
    id: string;
    title: string;
    playtime: number;
  }>;
}

function DashboardStats() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await api.get('/api/analytics/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPlaytime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    if (hours < 1) return `${minutes}m`;
    return `${hours}h`;
  };

  if (loading) {
    return (
      <div className="grid md:grid-cols-3 gap-6 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card p-6 animate-pulse">
            <div className="h-4 bg-white/20 rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-white/20 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-6 mb-6">
      <div className="glass-card p-6">
        <div className="text-white/70 text-sm mb-1">Total Playtime</div>
        <div className="text-3xl font-bold text-white">
          {data ? formatPlaytime(data.totalPlaytime) : '0h'}
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="text-white/70 text-sm mb-1">Games Owned</div>
        <div className="text-3xl font-bold text-white">{data?.totalGames || 0}</div>
      </div>

      <div className="glass-card p-6">
        <div className="text-white/70 text-sm mb-1">Achievements</div>
        <div className="text-3xl font-bold text-white">{data?.totalAchievements || 0}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const { platforms, loadPlatforms } = usePlatformStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadPlatforms();
  }, [loadPlatforms]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="glass-card p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Gaming Analytics Dashboard</h1>
              <p className="text-white/70 mt-1">Welcome back, {user?.displayName}!</p>
            </div>
            <button
              onClick={handleLogout}
              className="glass-card px-6 py-2 text-white hover:bg-white/20 transition-all"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <DashboardStats />

        {/* Platforms Section */}
        <div className="glass-card p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">Your Platforms</h2>
            <Link
              to="/platforms"
              className="glass-card px-4 py-2 text-white hover:bg-white/20 transition-all"
            >
              Manage Platforms
            </Link>
          </div>

          {platforms.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-white/70 mb-4">No platforms connected yet</p>
              <Link
                to="/platforms"
                className="inline-block glass-card px-6 py-3 text-white hover:bg-white/20 transition-all"
              >
                Connect Your First Platform
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {platforms.map((platform) => (
                <div key={platform.id} className="glass-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold capitalize">{platform.platform}</span>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        platform.syncStatus === 'syncing'
                          ? 'bg-blue-500/20 text-blue-300'
                          : platform.syncStatus === 'error'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-green-500/20 text-green-300'
                      }`}
                    >
                      {platform.syncStatus}
                    </span>
                  </div>
                  <p className="text-white/70 text-sm">{platform.platformUsername}</p>
                  {platform.lastSyncAt && (
                    <p className="text-white/50 text-xs mt-2">
                      Last synced: {new Date(platform.lastSyncAt).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Analytics Visualizations */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <PlaytimePieChart />

          {/* Coming Soon Placeholder */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-4">More Charts Coming Soon</h3>
            <div className="space-y-3">
              <div className="glass-card p-4">
                <h4 className="text-white font-semibold mb-2">💰 Spending Trends</h4>
                <p className="text-white/70 text-sm">Track your gaming expenses over time</p>
              </div>
              <div className="glass-card p-4">
                <h4 className="text-white font-semibold mb-2">📅 Activity Heatmap</h4>
                <p className="text-white/70 text-sm">
                  See your gaming patterns throughout the year
                </p>
              </div>
              <div className="glass-card p-4">
                <h4 className="text-white font-semibold mb-2">🏆 Achievement Timeline</h4>
                <p className="text-white/70 text-sm">
                  View your achievement unlocks chronologically
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="glass-card p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Coming Soon</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="glass-card p-4">
              <h3 className="text-white font-semibold mb-2">🎮 Game Library</h3>
              <p className="text-white/70 text-sm">Browse and search your entire game collection</p>
            </div>
            <div className="glass-card p-4">
              <h3 className="text-white font-semibold mb-2">🔍 Advanced Filtering</h3>
              <p className="text-white/70 text-sm">Filter games by genre, platform, and playtime</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
