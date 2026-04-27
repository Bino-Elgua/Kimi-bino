/**
 * Dashboard - Main holographic overview
 * Recent tasks, active agents, quick stats, and entry points
 */

import { motion } from 'framer-motion';
import { Plus, Mic, Zap, Clock, Coins, CheckCircle2, Activity } from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import ProgressRing from '@/components/ProgressRing';

export default function Dashboard() {
  const { setView } = useOrchestraStore();
  const { tasks, agents, totalCost, completedTasks } = useTaskAgentStore();

  const activeTasks = tasks.filter((t) => t.status === 'in_progress' || t.status === 'orchestrating');
  const recentCompleted = completedTasks().slice(0, 3);
  const activeAgents = agents.filter((a) => a.status === 'working' || a.status === 'thinking');

  return (
    <motion.div
      className="flex flex-1 flex-col px-4 pb-24 pt-14 md:px-8 md:pt-20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Orchestra</h1>
          <p className="text-sm text-slate-400">Your autonomous agent fleet</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setView('task_input')}
            className="glass-card-strong flex items-center gap-2 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:scale-105 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={<Zap className="h-4 w-4 text-amber-400" />} label="Active" value={activeTasks.length} />
        <StatCard icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />} label="Completed" value={completedTasks().length} />
        <StatCard icon={<Coins className="h-4 w-4 text-purple-400" />} label="Cost" value={`$${totalCost().toFixed(2)}`} />
        <StatCard icon={<Activity className="h-4 w-4 text-cyan-400" />} label="Agents" value={activeAgents.length} />
      </div>

      {/* Active Task / Create Prompt */}
      {activeTasks.length === 0 ? (
        <motion.div
          className="glass-card-strong mb-6 flex flex-col items-center justify-center p-8 text-center"
          whileHover={{ scale: 1.01 }}
          onClick={() => setView('task_input')}
        >
          <div className="agent-orb mb-4 h-16 w-16 bg-gradient-to-br from-cyan-400 to-purple-500 text-cyan-400" />
          <h2 className="mb-2 text-xl font-semibold">Start Your First Orchestra</h2>
          <p className="mb-4 max-w-md text-sm text-slate-400">
            Describe a task, and watch as AI agents autonomously decompose, delegate, and deliver.
          </p>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 rounded-xl bg-cyan-500/20 px-4 py-2 text-sm font-medium text-cyan-300">
              <Plus className="h-4 w-4" /> Type Task
            </button>
            <button className="flex items-center gap-2 rounded-xl bg-purple-500/20 px-4 py-2 text-sm font-medium text-purple-300">
              <Mic className="h-4 w-4" /> Voice
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="mb-6 space-y-3">
          <h2 className="text-sm font-medium text-slate-400">Active Performance</h2>
          {activeTasks.map((task) => (
            <motion.div
              key={task.id}
              className="glass-card p-4"
              whileHover={{ scale: 1.01 }}
              onClick={() => {
                useTaskAgentStore.getState().setActiveTask(task.id);
                setView('orchestra_live');
              }}
            >
              <div className="flex items-center gap-4">
                <ProgressRing progress={task.progress} size={56} strokeWidth={4} color="#00d4ff" />
                <div className="flex-1">
                  <h3 className="font-medium">{task.title}</h3>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {task.assignedAgents.length} agents
                    </span>
                    <span>{task.subtasks.filter((s) => s.status === 'complete').length}/{task.subtasks.length} done</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-cyan-400">{Math.round(task.progress)}%</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Agent Fleet Preview */}
      <div className="mb-6">
        <h2 className="mb-3 text-sm font-medium text-slate-400">Agent Fleet</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
          {agents.length === 0 ? (
            <p className="text-sm text-slate-500">No agents active. Start a task to spawn your orchestra.</p>
          ) : (
            agents.map((agent, i) => (
              <motion.button
                key={agent.id}
                className="glass-card flex min-w-[100px] flex-col items-center p-3 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setView('agent_portal')}
              >
                <div
                  className="agent-orb mb-2 flex h-12 w-12 items-center justify-center text-lg"
                  style={{ color: agent.color }}
                >
                  {agent.avatar}
                </div>
                <span className="text-xs font-medium">{agent.name}</span>
                <span className="text-[10px] text-slate-500">{agent.role}</span>
                <div className={`mt-1 h-1.5 w-1.5 rounded-full ${
                  agent.status === 'working' ? 'animate-pulse bg-emerald-400' :
                  agent.status === 'thinking' ? 'animate-pulse bg-amber-400' :
                  agent.status === 'error' ? 'bg-red-400' :
                  'bg-slate-500'
                }`} />
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Recent History */}
      {recentCompleted.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-medium text-slate-400">Recently Completed</h2>
          <div className="space-y-2">
            {recentCompleted.map((task) => (
              <div key={task.id} className="glass-card flex items-center gap-3 p-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <span className="flex-1 text-sm">{task.title}</span>
                <span className="text-xs text-slate-500">
                  {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <motion.div
      className="glass-card flex flex-col items-center p-3 text-center"
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="mb-1">{icon}</div>
      <span className="text-lg font-bold">{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
    </motion.div>
  );
}
