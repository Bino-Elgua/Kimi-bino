/**
 * Main App Component
 * Handles view routing, immersive background, and global layout.
 */

import { useEffect, Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useOnlineStatus } from '@/hooks/useHardware';
import LiquidGlassBackground from '@/components/LiquidGlassBackground';
import Navigation from '@/sections/Navigation';
import './App.css';

// Lazy load heavy sections
const SplashScreen = lazy(() => import('@/sections/SplashScreen'));
const Dashboard = lazy(() => import('@/sections/Dashboard'));
const TaskInput = lazy(() => import('@/sections/TaskInput'));
const OrchestraLive = lazy(() => import('@/sections/OrchestraLive'));
const AgentPortal = lazy(() => import('@/sections/AgentPortal'));
const Celebration = lazy(() => import('@/sections/Celebration'));
const Settings = lazy(() => import('@/sections/Settings'));
const History = lazy(() => import('@/sections/History'));

const viewComponents = {
  splash: SplashScreen,
  dashboard: Dashboard,
  task_input: TaskInput,
  orchestra_live: OrchestraLive,
  agent_portal: AgentPortal,
  celebration: Celebration,
  settings: Settings,
  history: History,
};

function App() {
  const { currentView, isTransitioning, setView } = useOrchestraStore();
  useOnlineStatus();

  // Auto-navigate from splash after animation
  useEffect(() => {
    if (currentView === 'splash') {
      const timer = setTimeout(() => setView('dashboard'), 3500);
      return () => clearTimeout(timer);
    }
  }, [currentView, setView]);

  // View Transitions API support
  useEffect(() => {
    const anyDoc = document as any;
    if (anyDoc.startViewTransition && !isTransitioning) {
      anyDoc.startViewTransition(() => {});
    }
  }, [currentView, isTransitioning]);

  const CurrentComponent = viewComponents[currentView] || Dashboard;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-white">
      {/* Immersive Background Layer */}
      <LiquidGlassBackground />

      {/* Main Content Layer */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <AnimatePresence mode="wait">
          <Suspense
            fallback={
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-1 items-center justify-center"
              >
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/30 border-t-cyan-400" />
              </motion.div>
            }
          >
            <CurrentComponent />
          </Suspense>
        </AnimatePresence>
      </div>

      {/* Navigation Overlay */}
      {currentView !== 'splash' && currentView !== 'celebration' && <Navigation />}

      {/* Global Status Bar */}
      <StatusBar />
    </div>
  );
}

function StatusBar() {
  const { isOnline, ambientMood, hardware } = useOrchestraStore();

  const moodColors = {
    calm: 'bg-teal-500/20 text-teal-300',
    focused: 'bg-cyan-500/20 text-cyan-300',
    excited: 'bg-amber-500/20 text-amber-300',
    celebratory: 'bg-pink-500/20 text-pink-300',
    alert: 'bg-red-500/20 text-red-300',
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-2 text-xs backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 ${moodColors[ambientMood]}`}>
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
          {ambientMood}
        </div>
        {!isOnline && (
          <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-red-300">Offline</span>
        )}
      </div>
      <div className="flex items-center gap-2 text-slate-400">
        {hardware.gyroscope.enabled && <span className="text-[10px]">GYRO</span>}
        {hardware.microphone.enabled && (
          <span className={`text-[10px] ${hardware.microphone.isListening ? 'text-cyan-400' : ''}`}>
            MIC
          </span>
        )}
        {hardware.haptics.enabled && <span className="text-[10px]">HAPTIC</span>}
      </div>
    </div>
  );
}

export default App;
