import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { usePlatformStore } from '../store/platformStore';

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
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="glass-card p-6">
            <div className="text-white/70 text-sm mb-1">Connected Platforms</div>
            <div className="text-3xl font-bold text-white">
              {platforms.filter((p) => p.isActive).length}
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="text-white/70 text-sm mb-1">Total Playtime</div>
            <div className="text-3xl font-bold text-white">0h</div>
            <div className="text-white/50 text-xs mt-1">Coming soon</div>
          </div>

          <div className="glass-card p-6">
            <div className="text-white/70 text-sm mb-1">Achievements</div>
            <div className="text-3xl font-bold text-white">0</div>
            <div className="text-white/50 text-xs mt-1">Coming soon</div>
          </div>
        </div>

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
                    <span className="text-white font-semibold capitalize">
                      {platform.platform}
                    </span>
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

        {/* Coming Soon Section */}
        <div className="glass-card p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Coming Soon</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="glass-card p-4">
              <h3 className="text-white font-semibold mb-2">📊 Analytics Charts</h3>
              <p className="text-white/70 text-sm">
                Visualize your gaming data with beautiful charts and graphs
              </p>
            </div>
            <div className="glass-card p-4">
              <h3 className="text-white font-semibold mb-2">🎮 Game Library</h3>
              <p className="text-white/70 text-sm">
                Browse and search your entire game collection
              </p>
            </div>
            <div className="glass-card p-4">
              <h3 className="text-white font-semibold mb-2">🏆 Achievement Tracking</h3>
              <p className="text-white/70 text-sm">
                Track achievements across all platforms
              </p>
            </div>
            <div className="glass-card p-4">
              <h3 className="text-white font-semibold mb-2">💰 Spending Analysis</h3>
              <p className="text-white/70 text-sm">
                Understand your gaming spending habits
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
