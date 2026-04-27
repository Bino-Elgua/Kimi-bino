/**
 * History - Past orchestra sessions archive
 */

import { motion } from 'framer-motion';
import { Clock, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';

export default function History() {
  const { setView } = useOrchestraStore();
  const { tasks, setActiveTask } = useTaskAgentStore();

  const sorted = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <motion.div
      className="flex flex-1 flex-col px-4 pb-24 pt-14 md:px-8 md:pt-20"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-6">
        <button onClick={() => setView('dashboard')} className="mb-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="mr-1 inline h-3 w-3" /> Back
        </button>
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-slate-400">{sorted.length} performances</p>
      </div>

      <div className="space-y-3">
        {sorted.length === 0 && (
          <div className="py-12 text-center text-slate-500">
            <Clock className="mx-auto mb-2 h-8 w-8" />
            <p>No performances yet</p>
          </div>
        )}

        {sorted.map((task, i) => (
          <motion.button
            key={task.id}
            className="glass-card w-full p-4 text-left"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.01 }}
            onClick={() => {
              setActiveTask(task.id);
              setView('orchestra_live');
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-medium">{task.title}</h3>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                  <span>{task.assignedAgents.length} agents</span>
                  <span>{task.subtasks.length} subtasks</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {task.status === 'complete' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : task.status === 'failed' ? (
                  <XCircle className="h-5 w-5 text-red-400" />
                ) : (
                  <div className="h-5 w-5">
                    <div className="h-full w-full animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${
                    task.status === 'complete' ? 'bg-emerald-400' :
                    task.status === 'failed' ? 'bg-red-400' :
                    'bg-cyan-400'
                  }`}
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
