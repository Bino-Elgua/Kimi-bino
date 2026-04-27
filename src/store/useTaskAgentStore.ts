/**
 * Aether Orchestra - Task & Agent Store (Zustand)
 * Manages tasks, agents, messages, and Ralph Loop state
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { OrchestraTask, Agent, AgentMessage, RalphLoopState, OrchestraSession } from '@/types';

interface TaskAgentState {
  // Tasks
  tasks: OrchestraTask[];
  activeTaskId: string | null;
  addTask: (task: OrchestraTask) => void;
  updateTask: (id: string, updates: Partial<OrchestraTask>) => void;
  completeTask: (id: string) => void;
  failTask: (id: string, reason: string) => void;
  setActiveTask: (id: string | null) => void;
  getTaskById: (id: string) => OrchestraTask | undefined;

  // Agents
  agents: Agent[];
  addAgent: (agent: Agent) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  removeAgent: (id: string) => void;
  getAgentById: (id: string) => Agent | undefined;
  getAgentsByRole: (role: Agent['role']) => Agent[];

  // Messages
  messages: AgentMessage[];
  addMessage: (msg: AgentMessage) => void;
  getMessagesForTask: (taskId: string) => AgentMessage[];
  getMessagesForAgent: (agentId: string) => AgentMessage[];

  // Ralph Loop
  loopState: RalphLoopState | null;
  setLoopState: (state: RalphLoopState | null) => void;
  updateLoopHeartbeat: (timestamp: number) => void;

  // Session
  currentSession: OrchestraSession | null;
  setSession: (session: OrchestraSession | null) => void;
  updateSessionCost: (cost: number) => void;

  // Computed
  totalProgress: () => number;
  activeAgents: () => Agent[];
  completedTasks: () => OrchestraTask[];
  totalCost: () => number;

  // History
  sessions: OrchestraSession[];
  archiveSession: (session: OrchestraSession) => void;
}


export const useTaskAgentStore = create<TaskAgentState>()(
  persist(
    (set, get) => ({
      tasks: [],
      activeTaskId: null,
      addTask: (task) =>
        set((state) => ({ tasks: [task, ...state.tasks], activeTaskId: task.id })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      completeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status: 'complete' as const, completedAt: Date.now(), progress: 100 } : t
          ),
        })),
      failTask: (id, reason) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status: 'failed' as const, metadata: { ...t.metadata, failureReason: reason } } : t
          ),
        })),
      setActiveTask: (id) => set({ activeTaskId: id }),
      getTaskById: (id) => get().tasks.find((t) => t.id === id),

      agents: [],
      addAgent: (agent) => set((state) => ({ agents: [...state.agents, agent] })),
      updateAgent: (id, updates) =>
        set((state) => ({
          agents: state.agents.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        })),
      removeAgent: (id) =>
        set((state) => ({ agents: state.agents.filter((a) => a.id !== id) })),
      getAgentById: (id) => get().agents.find((a) => a.id === id),
      getAgentsByRole: (role) => get().agents.filter((a) => a.role === role),

      messages: [],
      addMessage: (msg) =>
        set((state) => ({ messages: [...state.messages.slice(-500), msg] })), // keep last 500
      getMessagesForTask: (taskId) => get().messages.filter((m) => m.taskId === taskId),
      getMessagesForAgent: (agentId) =>
        get().messages.filter((m) => m.fromAgentId === agentId || m.toAgentId === agentId),

      loopState: null,
      setLoopState: (state) => set({ loopState: state }),
      updateLoopHeartbeat: (timestamp) =>
        set((state) => ({
          loopState: state.loopState
            ? {
                ...state.loopState,
                lastHeartbeat: timestamp,
                nextHeartbeat: timestamp + 5000,
              }
            : null,
        })),

      currentSession: null,
      setSession: (session) => set({ currentSession: session }),
      updateSessionCost: (cost) =>
        set((state) => ({
          currentSession: state.currentSession
            ? { ...state.currentSession, totalCost: state.currentSession.totalCost + cost }
            : null,
        })),

      totalProgress: () => {
        const { tasks, activeTaskId } = get();
        const active = tasks.find((t) => t.id === activeTaskId);
        if (!active) return 0;
        return active.progress;
      },
      activeAgents: () => get().agents.filter((a) => a.status === 'working' || a.status === 'thinking'),
      completedTasks: () => get().tasks.filter((t) => t.status === 'complete'),
      totalCost: () => {
        const { agents, currentSession } = get();
        const agentCosts = agents.reduce((sum, a) => sum + a.totalCost, 0);
        return (currentSession?.totalCost || 0) + agentCosts;
      },

      sessions: [],
      archiveSession: (session) =>
        set((state) => ({ sessions: [session, ...state.sessions.slice(49)] })), // keep last 50
    }),
    {
      name: 'aether-tasks-store',
      partialize: (state) => ({
        tasks: state.tasks,
        sessions: state.sessions,
        agents: state.agents,
      }),
    }
  )
);
