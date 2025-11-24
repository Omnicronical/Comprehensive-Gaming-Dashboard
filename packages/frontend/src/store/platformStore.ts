import { create } from 'zustand';
import { apiClient } from '../utils/api';
import { PlatformAccount, Platform } from '../types/entities';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface PlatformState {
  platforms: PlatformAccount[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadPlatforms: () => Promise<void>;
  linkPlatform: (platform: Platform, code: string, state: string) => Promise<void>;
  disconnectPlatform: (platform: Platform) => Promise<void>;
  triggerSync: (platformAccountId: string) => Promise<void>;
  clearError: () => void;
}

export const usePlatformStore = create<PlatformState>((set) => ({
  platforms: [],
  isLoading: false,
  error: null,

  loadPlatforms: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.getPlatforms();
      set({
        platforms: response.data,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to load platforms',
        isLoading: false,
      });
    }
  },

  linkPlatform: async (platform: Platform, code: string, state: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.linkPlatform(platform, code, state);
      const newPlatform = response.data;

      set((state) => ({
        platforms: [...state.platforms.filter((p) => p.platform !== platform), newPlatform],
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to link platform',
        isLoading: false,
      });
      throw error;
    }
  },

  disconnectPlatform: async (platform: Platform) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.disconnectPlatform(platform);

      set((state) => ({
        platforms: state.platforms.map((p) =>
          p.platform === platform ? { ...p, isActive: false } : p
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to disconnect platform',
        isLoading: false,
      });
      throw error;
    }
  },

  triggerSync: async (platformAccountId: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.triggerSync(platformAccountId);

      // Update platform status to syncing
      set((state) => ({
        platforms: state.platforms.map((p) =>
          p.id === platformAccountId ? { ...p, syncStatus: 'syncing' as const } : p
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to trigger sync',
        isLoading: false,
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
