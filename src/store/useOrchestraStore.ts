/**
 * Aether Orchestra - Main Orchestra Store (Zustand)
 * Global app state, view routing, user profile, hardware integration
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ViewState, UserProfile, HardwareState, OpenClawConfig } from '@/types';

interface OrchestraState {
  // Navigation / View State
  currentView: ViewState;
  previousView: ViewState | null;
  isTransitioning: boolean;
  setView: (view: ViewState) => void;
  goBack: () => void;

  // User
  user: UserProfile | null;
  isAuthenticated: boolean;
  setUser: (user: UserProfile | null) => void;
  updatePreferences: (prefs: Partial<UserProfile['preferences']>) => void;

  // Hardware Integration
  hardware: HardwareState;
  updateGyroscope: (data: { alpha: number; beta: number; gamma: number }) => void;
  updateAmbientLight: (value: number) => void;
  updateMicrophone: (data: { isListening: boolean; volume: number }) => void;
  toggleHardwareFeature: (feature: keyof HardwareState) => void;

  // OpenClaw Configuration
  config: OpenClawConfig;
  updateConfig: (cfg: Partial<OpenClawConfig>) => void;

  // App State
  isOnline: boolean;
  isLoading: boolean;
  error: string | null;
  setOnline: (val: boolean) => void;
  setLoading: (val: boolean) => void;
  setError: (err: string | null) => void;
  clearError: () => void;

  // Immersive Effects
  ambientMood: 'calm' | 'focused' | 'excited' | 'celebratory' | 'alert';
  setAmbientMood: (mood: OrchestraState['ambientMood']) => void;
  tiltIntensity: number; // 0-1 derived from gyroscope
  glowIntensity: number; // 0-1 derived from ambient light
}

const defaultHardware: HardwareState = {
  gyroscope: { alpha: 0, beta: 0, gamma: 0, enabled: false },
  ambientLight: { value: 50, enabled: false },
  microphone: { isListening: false, volume: 0, enabled: false },
  haptics: { supported: 'vibrate' in navigator, enabled: true },
  wakeLock: { active: false, enabled: true },
};

const defaultConfig: OpenClawConfig = {
  gatewayUrl: 'http://localhost:18789',
  apiKey: '',
  workspaceId: 'default',
  maxAgents: 8,
  heartbeatIntervalMs: 5000,
  qaEnabled: true,
  autoRetry: true,
  costLimit: 50,
  timeoutMinutes: 60,
};

export const useOrchestraStore = create<OrchestraState>()(
  persist(
    (set, get) => ({
      currentView: 'splash',
      previousView: null,
      isTransitioning: false,
      setView: (view) => {
        const { currentView } = get();
        set({ previousView: currentView, currentView: view, isTransitioning: true });
        setTimeout(() => set({ isTransitioning: false }), 600);
      },
      goBack: () => {
        const { previousView } = get();
        if (previousView) {
          set({ currentView: previousView, previousView: null });
        }
      },

      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      updatePreferences: (prefs) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, preferences: { ...state.user.preferences, ...prefs } }
            : null,
        })),

      hardware: defaultHardware,
      updateGyroscope: (data) =>
        set((state) => ({
          hardware: { ...state.hardware, gyroscope: { ...state.hardware.gyroscope, ...data } },
          tiltIntensity: Math.min(
            1,
            (Math.abs(data.beta) + Math.abs(data.gamma)) / 90
          ),
        })),
      updateAmbientLight: (value) =>
        set((state) => ({
          hardware: { ...state.hardware, ambientLight: { ...state.hardware.ambientLight, value } },
          glowIntensity: value / 100,
        })),
      updateMicrophone: (data) =>
        set((state) => ({
          hardware: { ...state.hardware, microphone: { ...state.hardware.microphone, ...data } },
        })),
      toggleHardwareFeature: (feature) =>
        set((state) => ({
          hardware: {
            ...state.hardware,
            [feature]: {
              ...(state.hardware[feature] as Record<string, unknown>),
              enabled: !(state.hardware[feature] as { enabled: boolean }).enabled,
            },
          },
        })),

      config: defaultConfig,
      updateConfig: (cfg) => set((state) => ({ config: { ...state.config, ...cfg } })),

      isOnline: navigator.onLine,
      isLoading: false,
      error: null,
      setOnline: (val) => set({ isOnline: val }),
      setLoading: (val) => set({ isLoading: val }),
      setError: (err) => set({ error: err }),
      clearError: () => set({ error: null }),

      ambientMood: 'calm',
      setAmbientMood: (mood) => set({ ambientMood: mood }),
      tiltIntensity: 0,
      glowIntensity: 0.5,
    }),
    {
      name: 'aether-orchestra-store',
      partialize: (state) => ({
        user: state.user,
        config: state.config,
        hardware: {
          ...state.hardware,
          gyroscope: { ...state.hardware.gyroscope, alpha: 0, beta: 0, gamma: 0 },
          microphone: { ...state.hardware.microphone, isListening: false, volume: 0 },
        },
      }),
    }
  )
);
