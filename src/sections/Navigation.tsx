/**
 * Navigation - Floating bottom nav with morph transitions
 */

import { motion } from 'framer-motion';
import { Home, Plus, Users, Settings, History } from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';

const NAV_ITEMS = [
  { view: 'dashboard' as const, icon: Home, label: 'Home' },
  { view: 'task_input' as const, icon: Plus, label: 'New' },
  { view: 'agent_portal' as const, icon: Users, label: 'Agents' },
  { view: 'history' as const, icon: History, label: 'History' },
  { view: 'settings' as const, icon: Settings, label: 'Settings' },
];

export default function Navigation() {
  const { currentView, setView } = useOrchestraStore();

  return (
    <motion.nav
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.5, type: 'spring', bounce: 0.3 }}
    >
      <div className="glass-card-strong flex items-center justify-around p-2">
        {NAV_ITEMS.map((item) => {
          const isActive = currentView === item.view;
          const Icon = item.icon;

          return (
            <motion.button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`relative flex flex-col items-center rounded-xl px-4 py-2 transition ${
                isActive ? 'text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
              whileTap={{ scale: 0.9 }}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 rounded-xl bg-cyan-400/10"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon className="h-5 w-5" />
              <span className="mt-0.5 text-[10px] font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}
