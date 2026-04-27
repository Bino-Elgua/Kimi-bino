/**
 * SplashScreen - Immersive entry animation
 * Kinetic typography, floating orbs, dramatic reveal
 */

import { motion } from 'framer-motion';

export default function SplashScreen() {
  return (
    <motion.div
      className="flex flex-1 flex-col items-center justify-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
    >
      {/* Central Orb */}
      <motion.div
        className="relative mb-8"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 1.2, type: 'spring', bounce: 0.4 }}
      >
        <div className="agent-orb h-32 w-32 bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 text-cyan-400" />
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-cyan-400/30"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 rounded-full border border-purple-400/20"
          animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
        />
      </motion.div>

      {/* Title */}
      <motion.h1
        className="kinetic-text mb-2 text-center text-5xl font-bold tracking-tight md:text-7xl"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8, type: 'spring' }}
      >
        Aether Orchestra
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-center text-lg text-slate-400 md:text-xl"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        Conduct your team of AI agents
      </motion.p>

      {/* Tagline */}
      <motion.div
        className="mt-6 flex items-center gap-2 text-sm text-slate-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
        <span>Autonomous. Persistent. Until it&apos;s done.</span>
      </motion.div>

      {/* Floating particles */}
      {Array.from({ length: 6 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-1 w-1 rounded-full bg-cyan-400/40"
          initial={{
            x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 800) - 400,
            y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 600) - 300,
            opacity: 0,
          }}
          animate={{
            y: [null, -30, 30],
            opacity: [0, 0.8, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.4,
          }}
        />
      ))}
    </motion.div>
  );
}
