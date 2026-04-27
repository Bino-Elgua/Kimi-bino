/**
 * OrchestraLive - Real-time orchestra performance view
 * Live progress, agent heartbeats, message stream, Ralph Loop status
 */

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pause, Square, Clock, Coins, MessageSquare,
  CheckCircle2, AlertCircle, Loader2, FileText, Heart,
} from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import { useHaptics } from '@/hooks/useHardware';
import { createRalphLoop } from '@/lib/ralph-loop';
import ProgressRing from '@/components/ProgressRing';

export default function OrchestraLive() {
  const { setView, setAmbientMood } = useOrchestraStore();
  const { tasks, activeTaskId, agents, messages, loopState, updateTask } = useTaskAgentStore();
  const { heartbeat } = useHaptics();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'agents' | 'messages' | 'files'>('overview');

  const task = tasks.find((t) => t.id === activeTaskId);

  // Start Ralph Loop
  useEffect(() => {
    if (!task) return;
    const loop = createRalphLoop(task.id, () => {});
    loop.start(3000);
    setAmbientMood('focused');
    return () => loop.stop();
  }, [task?.id]);

  // Auto-scroll messages
  useEffect(() => {
    if (scrollRef.current && activeTab === 'messages') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, activeTab]);

  // Heartbeat haptics
  useEffect(() => {
    if (!loopState?.isRunning) return;
    const interval = setInterval(() => {
      heartbeat('low');
    }, 5000);
    return () => clearInterval(interval);
  }, [loopState?.isRunning, heartbeat]);

  if (!task) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center">
        <p className="text-slate-400">No active performance</p>
        <button onClick={() => setView('dashboard')} className="mt-4 text-cyan-400">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const taskMessages = messages.filter((m) => m.taskId === task.id);
  const completedSub = task.subtasks.filter((s) => s.status === 'complete').length;

  return (
    <motion.div
      className="flex flex-1 flex-col px-4 pb-24 pt-14 md:px-8 md:pt-20"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <button onClick={() => setView('dashboard')} className="mb-2 text-sm text-slate-400 hover:text-white">
            ← Orchestra
          </button>
          <h1 className="text-xl font-bold md:text-2xl">{task.title}</h1>
          <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(task.createdAt).toLocaleTimeString()}
            </span>
            <span className="flex items-center gap-1">
              <Coins className="h-3 w-3" />
              ${task.costActual?.toFixed(2) || '0.00'}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <ControlButton
            icon={<Pause className="h-4 w-4" />}
            onClick={() => updateTask(task.id, { status: 'in_progress' })}
          />
          <ControlButton
            icon={<Square className="h-4 w-4" />}
            onClick={() => {
              setAmbientMood('calm');
              setView('dashboard');
            }}
          />
        </div>
      </div>

      {/* Progress Hero */}
      <div className="glass-card-strong mb-4 flex items-center gap-6 p-5">
        <ProgressRing progress={task.progress} size={72} strokeWidth={5} color="#00d4ff" />
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-lg font-bold text-cyan-400">{Math.round(task.progress)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${task.progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
            <span>{completedSub}/{task.subtasks.length} movements</span>
            {loopState?.isRunning && (
              <span className="flex items-center gap-1 text-emerald-400">
                <Heart className="h-3 w-3 animate-pulse" />
                Loop {loopState.currentIteration}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-1 rounded-xl bg-white/5 p-1">
        {(['overview', 'agents', 'messages', 'files'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize transition ${
              activeTab === tab ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <OverviewTab key="overview" task={task} agents={agents} />
          )}
          {activeTab === 'agents' && (
            <AgentsTab key="agents" agents={agents.filter((a) => task.assignedAgents.includes(a.id))} />
          )}
          {activeTab === 'messages' && (
            <MessagesTab key="messages" messages={taskMessages} scrollRef={scrollRef} />
          )}
          {activeTab === 'files' && (
            <FilesTab key="files" artifacts={task.artifacts} />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function ControlButton({ icon, onClick }: { icon: React.ReactNode; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="glass-card flex h-9 w-9 items-center justify-center text-slate-300"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      {icon}
    </motion.button>
  );
}

function OverviewTab({ task, agents }: { task: any; agents: any[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-3 overflow-y-auto pb-4 custom-scrollbar"
    >
      {/* Subtasks */}
      <div className="glass-card p-4">
        <h3 className="mb-3 text-sm font-medium">Movements</h3>
        <div className="space-y-2">
          {task.subtasks.map((sub: any, i: number) => {
            const agent = agents.find((a) => a.id === sub.assignedAgentId);
            const isDone = sub.status === 'complete' && sub.qaStatus === 'passed';
            const isFail = sub.qaStatus === 'failed';

            return (
              <motion.div
                key={sub.id}
                className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                  isDone ? 'border-emerald-400/30 bg-emerald-400/5' :
                  isFail ? 'border-red-400/30 bg-red-400/5' :
                  sub.status === 'in_progress' ? 'border-cyan-400/30 bg-cyan-400/5' :
                  'border-white/5 bg-white/5'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                  {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> :
                   isFail ? <AlertCircle className="h-4 w-4 text-red-400" /> :
                   sub.status === 'in_progress' ? <Loader2 className="h-4 w-4 animate-spin text-cyan-400" /> :
                   <span className="text-xs text-slate-500">{i + 1}</span>}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{sub.title}</p>
                  <p className="text-[10px] text-slate-500">
                    {agent?.name || 'Unassigned'} • {sub.status} {sub.qaStatus !== 'pending' && `• QA: ${sub.qaStatus}`}
                  </p>
                </div>
                <ProgressRing progress={sub.progress} size={32} strokeWidth={2} color={
                  isDone ? '#34d399' : isFail ? '#f87171' : '#00d4ff'
                } />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Ralph Loop Status */}
      <div className="glass-card p-4">
        <h3 className="mb-2 text-sm font-medium">Ralph Loop Status</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-white/5 p-2">
            <span className="text-slate-500">Status</span>
            <p className="font-medium text-cyan-400">Running</p>
          </div>
          <div className="rounded-lg bg-white/5 p-2">
            <span className="text-slate-500">Iteration</span>
            <p className="font-medium">{useTaskAgentStore.getState().loopState?.currentIteration || 0}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AgentsTab({ agents }: { agents: any[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid grid-cols-1 gap-3 md:grid-cols-2"
    >
      {agents.map((agent, i) => (
        <motion.div
          key={agent.id}
          className="glass-card p-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="mb-3 flex items-center gap-3">
            <div
              className="agent-orb flex h-12 w-12 items-center justify-center text-xl"
              style={{ color: agent.color }}
            >
              {agent.avatar}
            </div>
            <div>
              <h4 className="font-medium">{agent.name}</h4>
              <p className="text-xs text-slate-500">{agent.role}</p>
            </div>
            <div className={`ml-auto h-2 w-2 rounded-full ${
              agent.status === 'working' ? 'animate-pulse bg-emerald-400' :
              agent.status === 'thinking' ? 'animate-pulse bg-amber-400' :
              agent.status === 'error' ? 'bg-red-400' :
              'bg-slate-500'
            }`} />
          </div>

          {/* Stats */}
          <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-white/5 p-2">
              <span className="text-slate-500">Speed</span>
              <div className="mt-1 h-1 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-cyan-400" style={{ width: `${agent.performance.speed}%` }} />
              </div>
            </div>
            <div className="rounded-lg bg-white/5 p-2">
              <span className="text-slate-500">Accuracy</span>
              <div className="mt-1 h-1 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-purple-400" style={{ width: `${agent.performance.accuracy}%` }} />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tasks: {agent.tasksCompleted}</span>
            <span>Cost: ${agent.totalCost.toFixed(2)}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

function MessagesTab({ messages, scrollRef }: { messages: any[]; scrollRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <motion.div
      ref={scrollRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="h-full space-y-2 overflow-y-auto custom-scrollbar pr-1"
    >
      {messages.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">Messages will appear here...</p>
      )}
      {messages.map((msg, i) => (
        <motion.div
          key={msg.id}
          className={`rounded-xl p-3 text-sm ${
            msg.type === 'system' ? 'border border-cyan-400/20 bg-cyan-400/5' :
            msg.type === 'qa_result' ? 'border border-purple-400/20 bg-purple-400/5' :
            'bg-white/5'
          }`}
          initial={{ opacity: 0, x: msg.fromAgentId === 'system' ? 0 : 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: Math.min(i * 0.03, 0.5) }}
        >
          <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
            <MessageSquare className="h-3 w-3" />
            <span className="font-medium">{msg.fromAgentId === 'system' ? 'Orchestrator' : msg.fromAgentId.slice(0, 12)}</span>
            <span>•</span>
            <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
          </div>
          <p className="text-slate-200">{msg.content}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}

function FilesTab({ artifacts }: { artifacts: any[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-2"
    >
      {artifacts.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">Artifacts will appear here upon completion...</p>
      )}
      {artifacts.map((artifact, i) => (
        <motion.div
          key={artifact.id}
          className="glass-card flex items-center gap-3 p-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.1 }}
        >
          <FileText className="h-5 w-5 text-cyan-400" />
          <div className="flex-1">
            <p className="text-sm font-medium">{artifact.name}</p>
            <p className="text-xs text-slate-500">{artifact.type} • {artifact.mimeType}</p>
          </div>
          <button className="rounded-lg bg-white/5 px-3 py-1 text-xs text-cyan-400 hover:bg-white/10">
            Open
          </button>
        </motion.div>
      ))}
    </motion.div>
  );
}
