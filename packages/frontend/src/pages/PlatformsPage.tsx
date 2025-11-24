import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatformStore } from '../store/platformStore';
import { apiClient } from '../utils/api';
import { Platform } from '../types/entities';

const AVAILABLE_PLATFORMS: { id: Platform; name: string; icon: string }[] = [
  { id: 'steam', name: 'Steam', icon: '🎮' },
  { id: 'psn', name: 'PlayStation Network', icon: '🎮' },
  { id: 'xbox', name: 'Xbox Live', icon: '🎮' },
  { id: 'riot', name: 'Riot Games', icon: '🎮' },
  { id: 'epic', name: 'Epic Games', icon: '🎮' },
  { id: 'ubisoft', name: 'Ubisoft Connect', icon: '🎮' },
  { id: 'nintendo', name: 'Nintendo', icon: '🎮' },
];

export default function PlatformsPage() {
  const { platforms, loadPlatforms, disconnectPlatform, triggerSync } = usePlatformStore();
  const [connecting, setConnecting] = useState<Platform | null>(null);

  useEffect(() => {
    loadPlatforms();
  }, [loadPlatforms]);

  const handleConnect = async (platform: Platform) => {
    setConnecting(platform);
    try {
      const response = await apiClient.getPlatformAuthUrl(platform);
      const { authUrl } = response.data;
      
      // Redirect to OAuth URL
      window.location.href = authUrl;
    } catch (error) {
      console.error('Failed to get auth URL:', error);
      setConnecting(null);
    }
  };

  const handleDisconnect = async (platform: Platform) => {
    if (confirm(`Are you sure you want to disconnect ${platform}?`)) {
      try {
        await disconnectPlatform(platform);
      } catch (error) {
        console.error('Failed to disconnect:', error);
      }
    }
  };

  const handleSync = async (platformAccountId: string) => {
    try {
      await triggerSync(platformAccountId);
      alert('Sync started! Check back in a few moments.');
    } catch (error) {
      console.error('Failed to trigger sync:', error);
    }
  };

  const isConnected = (platformId: Platform) => {
    return platforms.some((p) => p.platform === platformId && p.isActive);
  };

  const getPlatformAccount = (platformId: Platform) => {
    return platforms.find((p) => p.platform === platformId);
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="glass-card p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Platform Connections</h1>
              <p className="text-white/70 mt-1">Connect your gaming platforms to sync your data</p>
            </div>
            <Link
              to="/dashboard"
              className="glass-card px-6 py-2 text-white hover:bg-white/20 transition-all"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Available Platforms */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AVAILABLE_PLATFORMS.map((platform) => {
            const connected = isConnected(platform.id);
            const account = getPlatformAccount(platform.id);

            return (
              <div key={platform.id} className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{platform.icon}</span>
                    <div>
                      <h3 className="text-xl font-semibold text-white">{platform.name}</h3>
                      {connected && account && (
                        <p className="text-white/70 text-sm">{account.platformUsername}</p>
                      )}
                    </div>
                  </div>
                  {connected && account && (
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        account.syncStatus === 'syncing'
                          ? 'bg-blue-500/20 text-blue-300'
                          : account.syncStatus === 'error'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-green-500/20 text-green-300'
                      }`}
                    >
                      {account.syncStatus}
                    </span>
                  )}
                </div>

                {connected && account ? (
                  <div className="space-y-2">
                    {account.lastSyncAt && (
                      <p className="text-white/50 text-xs">
                        Last synced: {new Date(account.lastSyncAt).toLocaleString()}
                      </p>
                    )}
                    {account.syncError && (
                      <p className="text-red-300 text-xs">Error: {account.syncError}</p>
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSync(account.id)}
                        disabled={account.syncStatus === 'syncing'}
                        className="flex-1 glass-card px-4 py-2 text-white text-sm hover:bg-white/20 transition-all disabled:opacity-50"
                      >
                        Sync Now
                      </button>
                      <button
                        onClick={() => handleDisconnect(platform.id)}
                        className="glass-card px-4 py-2 text-white text-sm hover:bg-red-500/20 transition-all"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleConnect(platform.id)}
                    disabled={connecting === platform.id}
                    className="w-full glass-card px-4 py-2 text-white hover:bg-white/20 transition-all disabled:opacity-50"
                  >
                    {connecting === platform.id ? 'Connecting...' : 'Connect'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Info Section */}
        <div className="glass-card p-6 mt-6">
          <h2 className="text-xl font-bold text-white mb-3">How it works</h2>
          <div className="space-y-2 text-white/70">
            <p>1. Click "Connect" on any platform to authorize access</p>
            <p>2. You'll be redirected to the platform's login page</p>
            <p>3. After authorization, your data will automatically sync</p>
            <p>4. Come back to see your unified gaming analytics!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
