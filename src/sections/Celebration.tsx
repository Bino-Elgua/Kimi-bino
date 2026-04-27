/**
 * Celebration - Completion celebration with particles, haptics, and fanfare
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Download, Share2, Home, Sparkles, FileCheck } from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import { useHaptics } from '@/hooks/useHardware';

export default function Celebration() {
  const { setView, setAmbientMood } = useOrchestraStore();
  const { tasks, activeTaskId } = useTaskAgentStore();
  const { celebrate } = useHaptics();
  const [showConfetti, setShowConfetti] = useState(true);

  const task = tasks.find((t) => t.id === activeTaskId);

  useEffect(() => {
    setAmbientMood('celebratory');
    celebrate();
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => {
      clearTimeout(timer);
      setAmbientMood('calm');
    };
  }, [setAmbientMood, celebrate]);

  const handleShare = async () => {
    const shareData = {
      title: `Aether Orchestra: ${task?.title || 'Task Complete'}`,
      text: `My AI orchestra completed "${task?.title}" with ${task?.assignedAgents.length || 0} agents!`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
        alert('Copied to clipboard!');
      }
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      className="flex flex-1 flex-col items-center justify-center px-4 pb-24 pt-14"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.6, type: 'spring', bounce: 0.3 }}
    >
      {/* Confetti Particles */}
      <AnimatePresence>
        {showConfetti && (
          <div className="pointer-events-none fixed inset-0 z-50">
            {Array.from({ length: 50 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute h-2 w-2 rounded-sm"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: '-10px',
                  backgroundColor: ['#00d4ff', '#7b61ff', '#ff00a0', '#34d399', '#fbbf24'][i % 5],
                }}
                animate={{
                  y: window.innerHeight + 20,
                  x: (Math.random() - 0.5) * 200,
                  rotate: Math.random() * 720,
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  ease: 'easeIn',
                  delay: Math.random() * 0.5,
                }}
                exit={{ opacity: 0 }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Trophy */}
      <motion.div
        className="agent-orb mb-6 flex h-24 w-24 items-center justify-center bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-amber-400"
        initial={{ y: -50, rotate: -20 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ delay: 0.2, type: 'spring', bounce: 0.5 }}
      >
        <Trophy className="h-12 w-12 text-white" />
      </motion.div>

      {/* Title */}
      <motion.h1
        className="kinetic-text mb-2 text-center text-4xl font-bold md:text-5xl"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        Performance Complete!
      </motion.h1>

      <motion.p
        className="mb-8 max-w-md text-center text-slate-400"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Your orchestra has finished every movement with QA approval.
      </motion.p>

      {/* Stats */}
      <motion.div
        className="glass-card-strong mb-8 grid w-full max-w-sm grid-cols-3 gap-4 p-4"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <div className="text-center">
          <Sparkles className="mx-auto mb-1 h-5 w-5 text-cyan-400" />
          <p className="text-lg font-bold">{task?.subtasks.length || 0}</p>
          <p className="text-[10px] text-slate-500">Movements</p>
        </div>
        <div className="text-center">
          <FileCheck className="mx-auto mb-1 h-5 w-5 text-emerald-400" />
          <p className="text-lg font-bold text-emerald-400">100%</p>
          <p className="text-[10px] text-slate-500">QA Passed</p>
        </div>
        <div className="text-center">
          <Trophy className="mx-auto mb-1 h-5 w-5 text-amber-400" />
          <p className="text-lg font-bold">{task?.assignedAgents.length || 0}</p>
          <p className="text-[10px] text-slate-500">Agents</p>
        </div>
      </motion.div>

      {/* Artifacts Preview */}
      {task && task.artifacts.length > 0 && (
        <motion.div
          className="mb-6 w-full max-w-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <h3 className="mb-2 text-sm font-medium text-slate-400">Deliverables</h3>
          <div className="space-y-2">
            {task.artifacts.map((artifact) => (
              <div key={artifact.id} className="glass-card flex items-center gap-3 p-3">
                <FileCheck className="h-5 w-5 text-emerald-400" />
                <span className="flex-1 text-sm">{artifact.name}</span>
                <button className="rounded-lg bg-white/5 px-2 py-1 text-xs text-cyan-400">
                  <Download className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <motion.div
        className="flex w-full max-w-sm flex-col gap-3"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.0 }}
      >
        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 py-3 text-sm font-semibold text-white"
        >
          <Share2 className="h-4 w-4" /> Share Result
        </button>
        <button
          onClick={() => setView('dashboard')}
          className="flex items-center justify-center gap-2 rounded-xl bg-white/5 py-3 text-sm text-slate-300 hover:bg-white/10"
        >
          <Home className="h-4 w-4" /> Return to Orchestra
        </button>
      </motion.div>
    </motion.div>
  );
}
