/**
 * TaskInput - Voice + text task creation with kinetic typography
 * Gyroscope-reactive UI, voice waveform visualization
 */

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Sparkles, Keyboard, Wand2 } from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import { useMicrophone, useHaptics } from '@/hooks/useHardware';
import { orchestrateTask } from '@/lib/agent-orchestrator';
import type { OrchestraTask } from '@/types';

const EXAMPLE_TASKS = [
  'Plan and launch my Q3 marketing campaign',
  'Build and deploy a full SaaS MVP feature',
  'Research competitors and write a strategic report',
  'Design a brand identity and landing page',
  'Audit my codebase for security vulnerabilities',
];

export default function TaskInput() {
  const { setView, setAmbientMood } = useOrchestraStore();
  const { addTask } = useTaskAgentStore();
  const { startListening, stopListening, isListening, volume } = useMicrophone();
  const { trigger, heartbeat } = useHaptics();

  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedExample, setSelectedExample] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(async () => {
    const text = input.trim() || (selectedExample !== null ? EXAMPLE_TASKS[selectedExample] : '');
    if (!text || isSubmitting) return;

    setIsSubmitting(true);
    trigger([30, 50, 30]);
    setAmbientMood('focused');

    const task: OrchestraTask = {
      id: `task-${crypto.randomUUID().slice(0, 8)}`,
      title: text.length > 60 ? text.slice(0, 60) + '...' : text,
      description: text,
      status: 'orchestrating',
      priority: 'high',
      createdAt: Date.now(),
      progress: 0,
      subtasks: [],
      assignedAgents: [],
      artifacts: [],
      tags: [],
      source: mode,
      metadata: {},
    };

    addTask(task);

    // Start orchestration
    await orchestrateTask(task);

    heartbeat('high');
    setAmbientMood('excited');
    setIsSubmitting(false);
    setView('orchestra_live');
  }, [input, selectedExample, isSubmitting, mode, addTask, setView, setAmbientMood, trigger, heartbeat]);

  const toggleVoice = useCallback(() => {
    if (isListening) {
      stopListening();
      setMode('text');
    } else {
      startListening();
      setMode('voice');
    }
  }, [isListening, startListening, stopListening]);

  return (
    <motion.div
      className="flex flex-1 flex-col px-4 pb-24 pt-14 md:px-8 md:pt-20"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => setView('dashboard')} className="mb-4 text-sm text-slate-400 hover:text-white">
          ← Back to Orchestra
        </button>
        <h1 className="text-2xl font-bold md:text-3xl">New Performance</h1>
        <p className="text-sm text-slate-400">What shall the orchestra play today?</p>
      </div>

      {/* Input Area */}
      <div className="glass-card-strong mb-6 p-4">
        <div className="mb-3 flex items-center gap-2">
          <button
            onClick={() => setMode('text')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'text' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Keyboard className="h-3 w-3" /> Type
          </button>
          <button
            onClick={toggleVoice}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'voice' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isListening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
            {isListening ? 'Listening...' : 'Voice'}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'text' ? (
            <motion.div key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your task in detail..."
                className="min-h-[120px] w-full resize-none rounded-xl bg-white/5 p-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
              />
            </motion.div>
          ) : (
            <motion.div
              key="voice"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-8"
            >
              {/* Voice Waveform */}
              <div className="mb-4 flex h-16 items-center gap-1">
                {Array.from({ length: 24 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 rounded-full bg-purple-400"
                    animate={{
                      height: isListening
                        ? [8, 20 + Math.random() * 40 * volume, 8]
                        : 8,
                    }}
                    transition={{
                      duration: 0.3,
                      repeat: Infinity,
                      delay: i * 0.05,
                    }}
                    style={{ opacity: isListening ? 0.6 + volume * 0.4 : 0.3 }}
                  />
                ))}
              </div>
              <p className="text-sm text-slate-400">
                {isListening ? 'Listening... Speak your task' : 'Tap microphone to start'}
              </p>
              {/* Speech recognition would populate input here in real impl */}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit Button */}
        <motion.button
          onClick={handleSubmit}
          disabled={isSubmitting || (!input.trim() && selectedExample === null)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 py-3 text-sm font-semibold text-white transition disabled:opacity-40"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isSubmitting ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Orchestrating...
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" />
              Start Orchestra
            </>
          )}
        </motion.button>
      </div>

      {/* Example Tasks */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-400">
          <Sparkles className="h-3 w-3" /> Inspiration
        </h2>
        <div className="space-y-2">
          {EXAMPLE_TASKS.map((example, i) => (
            <motion.button
              key={i}
              onClick={() => {
                setSelectedExample(i);
                setInput(example);
              }}
              className={`w-full rounded-xl border p-3 text-left text-sm transition ${
                selectedExample === i
                  ? 'border-cyan-400/40 bg-cyan-400/10'
                  : 'border-white/5 bg-white/5 hover:border-white/15 hover:bg-white/8'
              }`}
              whileHover={{ scale: 1.01, x: 4 }}
              whileTap={{ scale: 0.99 }}
            >
              {example}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
