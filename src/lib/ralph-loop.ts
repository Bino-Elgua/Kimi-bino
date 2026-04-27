/**
 * Ralph Loop Engine
 * Autonomous heartbeat-driven loop that manages tasks, progress,
 * implementation plans, and memory. Never stops until 100% complete.
 */

import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import type { RalphLoopState, OrchestraTask, SubTask, Agent } from '@/types';

export interface LoopFileSystem {
  tasksFile: string;        // tasks.md - all tasks and subtasks
  progressFile: string;     // progress.md - current status
  planFile: string;         // IMPLEMENTATION_PLAN.md - execution strategy
  heartbeatFile: string;    // HEARTBEAT.md - last check-in
  memoryFile: string;       // MEMORY.md - learnings, context, decisions
}

const generateTasksMarkdown = (task: OrchestraTask, subtasks: SubTask[]): string => {
  const lines = [
    `# Task Orchestra: ${task.title}`,
    ``,
    `## Main Task`,
    `- **ID**: ${task.id}`,
    `- **Status**: ${task.status}`,
    `- **Priority**: ${task.priority}`,
    `- **Progress**: ${task.progress}%`,
    `- **Created**: ${new Date(task.createdAt).toISOString()}`,
    ``,
    `## Subtasks (${subtasks.length})`,
    ...subtasks.map((st) => [
      `### ${st.id}: ${st.title}`,
      `- Status: ${st.status}`,
      `- Agent: ${st.assignedAgentId || 'unassigned'}`,
      `- Progress: ${st.progress}%`,
      `- QA: ${st.qaStatus}`,
      `- Dependencies: ${st.dependencies.join(', ') || 'none'}`,
      ``,
    ].join('\n')),
    `## Artifacts`,
    ...task.artifacts.map((a) => `- [${a.name}](${a.url || '#'}) (${a.type})`),
  ];
  return lines.join('\n');
};

const generateProgressMarkdown = (task: OrchestraTask, subtasks: SubTask[], agents: Agent[]): string => {
  const completed = subtasks.filter((s) => s.status === 'complete').length;
  const inProgress = subtasks.filter((s) => s.status === 'in_progress').length;
  const blocked = subtasks.filter((s) => s.status === 'blocked').length;
  const qaPassed = subtasks.filter((s) => s.qaStatus === 'passed').length;

  return [
    `# Progress Report`,
    ``,
    `## Summary`,
    `- **Overall Progress**: ${task.progress}%`,
    `- **Subtasks Completed**: ${completed}/${subtasks.length}`,
    `- **In Progress**: ${inProgress}`,
    `- **Blocked**: ${blocked}`,
    `- **QA Passed**: ${qaPassed}/${subtasks.length}`,
    ``,
    `## Agent Status`,
    ...agents.map((a) => `- **${a.name}** (${a.role}): ${a.status} | Tasks: ${a.tasksCompleted} | Cost: $${a.totalCost.toFixed(2)}`),
    ``,
    `## Timeline`,
    `- Started: ${new Date(task.createdAt).toISOString()}`,
    `- Estimated: ${task.estimatedDuration ? task.estimatedDuration + ' min' : 'N/A'}`,
    `- Elapsed: ${task.actualDuration ? task.actualDuration + ' min' : 'N/A'}`,
  ].join('\n');
};

const generatePlanMarkdown = (task: OrchestraTask, subtasks: SubTask[]): string => {
  const pending = subtasks.filter((s) => s.status === 'pending');
  return [
    `# Implementation Plan`,
    ``,
    `## Strategy`,
    `Decompose "${task.title}" into ${subtasks.length} subtasks with dependency-aware parallel execution.`,
    ``,
    `## Execution Order`,
    ...subtasks.map((st, i) => `${i + 1}. **${st.title}** [${st.status}]${st.assignedAgentId ? ` -> ${st.assignedAgentId}` : ''}`),
    ``,
    `## Ready to Execute`,
    ...pending.map((st) => `- ${st.title} (deps: ${st.dependencies.join(', ') || 'none'})`),
  ].join('\n');
};

const generateHeartbeatMarkdown = (state: RalphLoopState): string => {
  return [
    `# Heartbeat`,
    ``,
    `- **Iteration**: ${state.currentIteration}`,
    `- **Last Pulse**: ${new Date(state.lastHeartbeat).toISOString()}`,
    `- **Next Pulse**: ${new Date(state.nextHeartbeat).toISOString()}`,
    `- **Active Agents**: ${state.activeAgents.length}`,
    `- **Completed**: ${state.completedAgents.length}`,
    `- **Blocked**: ${state.blockedAgents.length}`,
    `- **Global Status**: ${state.globalStatus}`,
  ].join('\n');
};

const generateMemoryMarkdown = (task: OrchestraTask, messages: any[]): string => {
  const learnings = messages
    .filter((m) => m.type === 'system' && m.metadata?.learning)
    .map((m) => `- ${m.content}`);

  return [
    `# Memory`,
    ``,
    `## Context`,
    `Task: ${task.title}`,
    `ID: ${task.id}`,
    ``,
    `## Learnings`,
    ...(learnings.length ? learnings : ['- No learnings yet']),
    ``,
    `## Decisions Log`,
    ...messages
      .filter((m) => m.metadata?.decision)
      .map((m) => `- [${new Date(m.timestamp).toISOString()}] ${m.content}`),
  ].join('\n');
};

export class RalphLoopEngine {
  private timer: ReturnType<typeof setInterval> | null = null;
  private iteration = 0;
  private taskId: string;
  private onUpdate: (fs: LoopFileSystem, state: RalphLoopState) => void;

  constructor(
    taskId: string,
    onUpdate: (fs: LoopFileSystem, state: RalphLoopState) => void
  ) {
    this.taskId = taskId;
    this.onUpdate = onUpdate;
  }

  start(intervalMs = 5000) {
    if (this.timer) return;
    this.iteration = 0;
    this.timer = setInterval(() => this.tick(), intervalMs);
    this.tick(); // immediate first tick
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tick() {
    const store = useTaskAgentStore.getState();
    const task = store.getTaskById(this.taskId);
    if (!task) return;

    const subtasks = task.subtasks;
    const agents = store.agents.filter((a) => task.assignedAgents.includes(a.id));
    const messages = store.getMessagesForTask(this.taskId);

    this.iteration++;

    // Evaluate completion
    const allComplete = subtasks.length > 0 && subtasks.every((s) => s.status === 'complete');
    const allQAPassed = subtasks.length > 0 && subtasks.every((s) => s.qaStatus === 'passed');
    const isDone = allComplete && allQAPassed;

    const state: RalphLoopState = {
      isRunning: !isDone,
      currentIteration: this.iteration,
      lastHeartbeat: Date.now(),
      nextHeartbeat: Date.now() + 5000,
      tasksFile: generateTasksMarkdown(task, subtasks),
      progressFile: generateProgressMarkdown(task, subtasks, agents),
      planFile: generatePlanMarkdown(task, subtasks),
      heartbeatFile: generateHeartbeatMarkdown({
        isRunning: !isDone,
        currentIteration: this.iteration,
        lastHeartbeat: Date.now(),
        nextHeartbeat: Date.now() + 5000,
        tasksFile: '',
        progressFile: '',
        planFile: '',
        heartbeatFile: '',
        memoryFile: '',
        activeAgents: agents.filter((a) => a.status === 'working').map((a) => a.id),
        completedAgents: agents.filter((a) => a.status === 'idle' && a.tasksCompleted > 0).map((a) => a.id),
        blockedAgents: agents.filter((a) => a.status === 'error').map((a) => a.id),
        globalStatus: isDone ? 'completing' : 'running',
      }),
      memoryFile: generateMemoryMarkdown(task, messages),
      activeAgents: agents.filter((a) => a.status === 'working').map((a) => a.id),
      completedAgents: agents.filter((a) => a.status === 'idle' && a.tasksCompleted > 0).map((a) => a.id),
      blockedAgents: agents.filter((a) => a.status === 'error').map((a) => a.id),
      globalStatus: isDone ? 'completing' : 'running',
    };

    if (isDone) {
      state.globalStatus = 'complete';
      store.completeTask(this.taskId);
      this.stop();
    }

    store.setLoopState(state);
    store.updateLoopHeartbeat(Date.now());

    this.onUpdate(
      {
        tasksFile: state.tasksFile,
        progressFile: state.progressFile,
        planFile: state.planFile,
        heartbeatFile: state.heartbeatFile,
        memoryFile: state.memoryFile,
      },
      state
    );
  }
}

export function createRalphLoop(taskId: string, onUpdate: (fs: LoopFileSystem, state: RalphLoopState) => void) {
  return new RalphLoopEngine(taskId, onUpdate);
}
