/**
 * Agent Orchestrator
 * Spawns specialist agents, delegates subtasks, manages agent-to-agent
 * messaging, and coordinates the QA gates.
 */

import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import type { Agent, AgentRole, OrchestraTask, SubTask, AgentMessage } from '@/types';

export const AGENT_TEMPLATES: Record<AgentRole, Omit<Agent, 'id' | 'status' | 'currentTaskId' | 'totalCost' | 'tasksCompleted' | 'qaScore' | 'heartbeat'>> = {
  orchestrator: {
    name: 'Maestro',
    role: 'orchestrator',
    avatar: '🎼',
    color: '#FFD700',
    skills: ['planning', 'coordination', 'system_design', 'agent_management'],
    performance: { speed: 85, accuracy: 95, creativity: 80, reliability: 98 },
    personality: {
      tone: 'authoritative yet warm',
      emoji: '🎼',
      greeting: 'The orchestra awaits your command.',
      signature: '— Maestro',
    },
    costPerMinute: 0.05,
  },
  researcher: {
    name: 'Seeker',
    role: 'researcher',
    avatar: '🔭',
    color: '#00D4AA',
    skills: ['web_search', 'data_analysis', 'information_synthesis', 'source_verification'],
    performance: { speed: 90, accuracy: 92, creativity: 75, reliability: 95 },
    personality: {
      tone: 'curious and thorough',
      emoji: '🔭',
      greeting: 'I\'ll find what you need.',
      signature: '— Seeker',
    },
    costPerMinute: 0.03,
  },
  coder: {
    name: 'Builder',
    role: 'coder',
    avatar: '⚡',
    color: '#7B61FF',
    skills: ['typescript', 'python', 'react', 'nodejs', 'database_design', 'api_development', 'testing'],
    performance: { speed: 88, accuracy: 90, creativity: 85, reliability: 93 },
    personality: {
      tone: 'precise and innovative',
      emoji: '⚡',
      greeting: 'Let\'s build something extraordinary.',
      signature: '— Builder',
    },
    costPerMinute: 0.04,
  },
  writer: {
    name: 'Scribe',
    role: 'writer',
    avatar: '✍️',
    color: '#FF6B6B',
    skills: ['copywriting', 'technical_writing', 'content_strategy', 'editing', 'seo'],
    performance: { speed: 85, accuracy: 94, creativity: 95, reliability: 92 },
    personality: {
      tone: 'eloquent and persuasive',
      emoji: '✍️',
      greeting: 'Words are my instrument.',
      signature: '— Scribe',
    },
    costPerMinute: 0.03,
  },
  designer: {
    name: 'Visionary',
    role: 'designer',
    avatar: '🎨',
    color: '#FF00A0',
    skills: ['ui_design', 'ux_research', 'branding', 'illustration', 'motion_design', 'figma'],
    performance: { speed: 80, accuracy: 88, creativity: 98, reliability: 90 },
    personality: {
      tone: 'visionary and artistic',
      emoji: '🎨',
      greeting: 'Beauty meets function.',
      signature: '— Visionary',
    },
    costPerMinute: 0.04,
  },
  qa_engineer: {
    name: 'Guardian',
    role: 'qa_engineer',
    avatar: '🛡️',
    color: '#00F0FF',
    skills: ['testing', 'security_audit', 'performance_review', 'code_review', 'compliance'],
    performance: { speed: 82, accuracy: 98, creativity: 60, reliability: 99 },
    personality: {
      tone: 'rigorous and protective',
      emoji: '🛡️',
      greeting: 'Quality is non-negotiable.',
      signature: '— Guardian',
    },
    costPerMinute: 0.035,
  },
  executor: {
    name: 'Runner',
    role: 'executor',
    avatar: '🚀',
    color: '#39FF14',
    skills: ['deployment', 'ci_cd', 'cloud_infrastructure', 'monitoring', 'rollback'],
    performance: { speed: 95, accuracy: 87, creativity: 70, reliability: 94 },
    personality: {
      tone: 'fast and fearless',
      emoji: '🚀',
      greeting: 'Ship it!',
      signature: '— Runner',
    },
    costPerMinute: 0.03,
  },
  analyst: {
    name: 'Oracle',
    role: 'analyst',
    avatar: '📊',
    color: '#FFA500',
    skills: ['data_analysis', 'business_intelligence', 'forecasting', 'reporting', 'visualization'],
    performance: { speed: 83, accuracy: 96, creativity: 78, reliability: 95 },
    personality: {
      tone: 'insightful and methodical',
      emoji: '📊',
      greeting: 'The numbers tell a story.',
      signature: '— Oracle',
    },
    costPerMinute: 0.03,
  },
  devops: {
    name: 'Architect',
    role: 'devops',
    avatar: '🏗️',
    color: '#A855F7',
    skills: ['infrastructure_as_code', 'kubernetes', 'terraform', 'monitoring', 'security'],
    performance: { speed: 86, accuracy: 93, creativity: 82, reliability: 97 },
    personality: {
      tone: 'systematic and reliable',
      emoji: '🏗️',
      greeting: 'Solid foundations, infinite scale.',
      signature: '— Architect',
    },
    costPerMinute: 0.04,
  },
  security: {
    name: 'Warden',
    role: 'security',
    avatar: '🔒',
    color: '#DC2626',
    skills: ['penetration_testing', 'threat_modeling', 'compliance', 'encryption', 'audit'],
    performance: { speed: 78, accuracy: 99, creativity: 65, reliability: 99 },
    personality: {
      tone: 'vigilant and uncompromising',
      emoji: '🔒',
      greeting: 'Your fortress is my duty.',
      signature: '— Warden',
    },
    costPerMinute: 0.045,
  },
};

export function spawnAgent(role: AgentRole, customName?: string): Agent {
  const template = AGENT_TEMPLATES[role];
  const agent: Agent = {
    ...template,
    id: `agent-${role}-${crypto.randomUUID().slice(0, 8)}`,
    name: customName || template.name,
    status: 'idle',
    currentTaskId: undefined,
    totalCost: 0,
    tasksCompleted: 0,
    qaScore: 100,
    heartbeat: {
      lastPing: Date.now(),
      intervalMs: 5000,
      status: 'healthy',
      latencyMs: 0,
      uptimePercent: 100,
    },
  };

  useTaskAgentStore.getState().addAgent(agent);
  return agent;
}

export function spawnDefaultTeam(): Agent[] {
  const roles: AgentRole[] = ['orchestrator', 'researcher', 'coder', 'writer', 'designer', 'qa_engineer'];
  return roles.map((role) => spawnAgent(role));
}

export async function delegateTask(taskId: string, agentId: string, subtaskId?: string) {
  const store = useTaskAgentStore.getState();
  const task = store.getTaskById(taskId);
  const agent = store.getAgentById(agentId);
  if (!task || !agent) return;

  // Update agent status
  store.updateAgent(agentId, {
    status: 'working',
    currentTaskId: taskId,
  });

  // Create delegation message
  const message: AgentMessage = {
    id: crypto.randomUUID(),
    fromAgentId: 'system',
    toAgentId: agentId,
    type: 'task_assignment',
    content: `You have been assigned to task: "${task.title}"${subtaskId ? ` (subtask: ${subtaskId})` : ''}`,
    timestamp: Date.now(),
    taskId,
    priority: task.priority === 'critical' ? 'urgent' : task.priority === 'high' ? 'high' : 'normal',
    metadata: { subtaskId },
  };
  store.addMessage(message);

  // Simulate agent working (in real impl, this goes to OpenClaw)
  simulateAgentWork(agentId, taskId, subtaskId);
}

function simulateAgentWork(agentId: string, taskId: string, subtaskId?: string) {
  const store = useTaskAgentStore.getState();
  const agent = store.getAgentById(agentId);
  if (!agent) return;

  // Update to thinking
  store.updateAgent(agentId, { status: 'thinking' });
  store.addMessage({
    id: crypto.randomUUID(),
    fromAgentId: agentId,
    type: 'status_update',
    content: `${agent.personality.greeting} Starting work on "${store.getTaskById(taskId)?.title}"...`,
    timestamp: Date.now(),
    taskId,
    priority: 'normal',
  });

  // Simulate work duration
  const duration = 3000 + Math.random() * 7000;

  setTimeout(() => {
    // Complete work
    store.updateAgent(agentId, {
      status: 'idle',
      currentTaskId: undefined,
      totalCost: agent.totalCost + (agent.costPerMinute * (duration / 60000)),
      tasksCompleted: agent.tasksCompleted + 1,
    });

    // Update subtask if applicable
    if (subtaskId) {
      const task = store.getTaskById(taskId);
      const subtask = task?.subtasks.find((s) => s.id === subtaskId);
      if (subtask) {
        store.updateTask(taskId, {
          subtasks: task!.subtasks.map((s) =>
            s.id === subtaskId
              ? { ...s, status: 'complete', progress: 100, completedAt: Date.now(), qaStatus: 'in_review' }
              : s
          ),
        });
      }
    }

    store.addMessage({
      id: crypto.randomUUID(),
      fromAgentId: agentId,
      type: 'status_update',
      content: `Task complete. ${agent.personality.signature}`,
      timestamp: Date.now(),
      taskId,
      priority: 'normal',
    });

    // Trigger QA
    if (useOrchestraStore.getState().config.qaEnabled) {
      triggerQA(taskId, subtaskId);
    }
  }, duration);
}

function triggerQA(taskId: string, subtaskId?: string) {
  const store = useTaskAgentStore.getState();
  const qaAgent = store.getAgentsByRole('qa_engineer')[0];
  if (!qaAgent) return;

  store.addMessage({
    id: crypto.randomUUID(),
    fromAgentId: qaAgent.id,
    type: 'qa_result',
    content: `Initiating QA review for ${subtaskId || taskId}...`,
    timestamp: Date.now(),
    taskId,
    priority: 'high',
  });

  setTimeout(() => {
    const passed = Math.random() > 0.15; // 85% pass rate simulation
    if (subtaskId) {
      const task = store.getTaskById(taskId);
      if (task) {
        store.updateTask(taskId, {
          subtasks: task.subtasks.map((s) =>
            s.id === subtaskId ? { ...s, qaStatus: passed ? 'passed' : 'failed' } : s
          ),
        });
      }
    }

    store.addMessage({
      id: crypto.randomUUID(),
      fromAgentId: qaAgent.id,
      type: 'qa_result',
      content: passed
        ? `QA passed. Quality standards met. ✓`
        : `QA failed. Issues detected. Sending back for rework.`,
      timestamp: Date.now(),
      taskId,
      priority: passed ? 'normal' : 'urgent',
      metadata: { passed, subtaskId },
    });

    if (!passed && subtaskId) {
      // Rework assignment
      const task = store.getTaskById(taskId);
      const subtask = task?.subtasks.find((s) => s.id === subtaskId);
      if (subtask?.assignedAgentId) {
        store.updateTask(taskId, {
          subtasks: task!.subtasks.map((s) =>
            s.id === subtaskId ? { ...s, status: 'in_progress', progress: 0 } : s
          ),
        });
        simulateAgentWork(subtask.assignedAgentId, taskId, subtaskId);
      }
    }
  }, 2000);
}

export async function orchestrateTask(task: OrchestraTask) {
  const store = useTaskAgentStore.getState();

  // Ensure we have an orchestrator
  let orchestrator = store.getAgentsByRole('orchestrator')[0];
  if (!orchestrator) {
    orchestrator = spawnAgent('orchestrator');
  }

  // Spawn needed specialists based on task analysis
  const neededRoles = analyzeTaskNeeds(task);
  const agents = neededRoles.map((role) => {
    const existing = store.getAgentsByRole(role)[0];
    return existing || spawnAgent(role);
  });

  // Create subtasks
  const subtasks = generateSubtasks(task, agents);
  store.updateTask(task.id, { subtasks, assignedAgents: agents.map((a) => a.id), status: 'orchestrating' });

  // Orchestrator announces
  store.addMessage({
    id: crypto.randomUUID(),
    fromAgentId: orchestrator.id,
    type: 'system',
    content: `🎼 Orchestra assembled! ${agents.length} agents ready. Decomposed into ${subtasks.length} subtasks. Initiating execution...`,
    timestamp: Date.now(),
    taskId: task.id,
    priority: 'high',
  });

  // Delegate in dependency order
  const total = subtasks.length;

  for (const subtask of subtasks) {
    const depsMet = subtask.dependencies.every((depId) => {
      const dep = subtasks.find((s) => s.id === depId);
      return dep?.status === 'complete' && dep?.qaStatus === 'passed';
    });

    if (depsMet || subtask.dependencies.length === 0) {
      const agent = agents.find((a) => a.role === subtask.assignedAgentId || a.id === subtask.assignedAgentId);
      if (agent) {
        await delegateTask(task.id, agent.id, subtask.id);
      }
    }
  }

  // Watch for completion and trigger celebration
  const checkInterval = setInterval(() => {
    const currentTask = store.getTaskById(task.id);
    if (!currentTask) {
      clearInterval(checkInterval);
      return;
    }

    const progress = currentTask.subtasks.length
      ? (currentTask.subtasks.filter((s) => s.status === 'complete').length / currentTask.subtasks.length) * 100
      : 0;
    store.updateTask(task.id, { progress });

    const allDone = currentTask.subtasks.every((s) => s.status === 'complete' && s.qaStatus === 'passed');
    if (allDone) {
      clearInterval(checkInterval);
      store.completeTask(task.id);
      store.addMessage({
        id: crypto.randomUUID(),
        fromAgentId: orchestrator.id,
        type: 'system',
        content: `🎉 Orchestra complete! All ${total} movements finished. QA passed. Delivering final artifacts...`,
        timestamp: Date.now(),
        taskId: task.id,
        priority: 'high',
      });
    }
  }, 1000);
}

function analyzeTaskNeeds(task: OrchestraTask): AgentRole[] {
  const title = task.title.toLowerCase();
  const desc = (task.description || '').toLowerCase();
  const combined = `${title} ${desc}`;

  const roles: AgentRole[] = [];

  if (/code|app|build|develop|api|backend|frontend|feature/i.test(combined)) roles.push('coder');
  if (/research|find|analyze|data|market|competitor/i.test(combined)) roles.push('researcher');
  if (/write|content|blog|copy|document|essay/i.test(combined)) roles.push('writer');
  if (/design|ui|ux|brand|logo|visual|mockup/i.test(combined)) roles.push('designer');
  if (/deploy|host|server|infrastructure|cloud|ci\/cd/i.test(combined)) roles.push('devops', 'executor');
  if (/test|qa|quality|audit|review/i.test(combined)) roles.push('qa_engineer');
  if (/security|protect|encrypt|compliance|gdpr/i.test(combined)) roles.push('security');

  // Always include these
  if (!roles.includes('qa_engineer')) roles.push('qa_engineer');

  return [...new Set(roles)];
}

function generateSubtasks(task: OrchestraTask, agents: Agent[]): SubTask[] {
  const roles = agents.map((a) => a.role);
  const subtasks: SubTask[] = [];

  if (roles.includes('researcher')) {
    subtasks.push({
      id: `sub-${crypto.randomUUID().slice(0, 6)}`,
      title: 'Research & Analysis',
      description: 'Gather information, analyze requirements, and synthesize findings',
      status: 'pending',
      assignedAgentId: agents.find((a) => a.role === 'researcher')?.id,
      parentTaskId: task.id,
      dependencies: [],
      progress: 0,
      createdAt: Date.now(),
      qaStatus: 'pending',
      artifacts: [],
    });
  }

  if (roles.includes('designer')) {
    subtasks.push({
      id: `sub-${crypto.randomUUID().slice(0, 6)}`,
      title: 'Design & UX Planning',
      description: 'Create visual design, user flows, and experience architecture',
      status: 'pending',
      assignedAgentId: agents.find((a) => a.role === 'designer')?.id,
      parentTaskId: task.id,
      dependencies: subtasks.map((s) => s.id), // depends on research
      progress: 0,
      createdAt: Date.now(),
      qaStatus: 'pending',
      artifacts: [],
    });
  }

  if (roles.includes('writer')) {
    subtasks.push({
      id: `sub-${crypto.randomUUID().slice(0, 6)}`,
      title: 'Content Creation',
      description: 'Write copy, documentation, and content assets',
      status: 'pending',
      assignedAgentId: agents.find((a) => a.role === 'writer')?.id,
      parentTaskId: task.id,
      dependencies: [],
      progress: 0,
      createdAt: Date.now(),
      qaStatus: 'pending',
      artifacts: [],
    });
  }

  if (roles.includes('coder')) {
    subtasks.push({
      id: `sub-${crypto.randomUUID().slice(0, 6)}`,
      title: 'Implementation & Development',
      description: 'Build features, write code, and integrate systems',
      status: 'pending',
      assignedAgentId: agents.find((a) => a.role === 'coder')?.id,
      parentTaskId: task.id,
      dependencies: subtasks
        .filter((s) => s.title.includes('Design') || s.title.includes('Research'))
        .map((s) => s.id),
      progress: 0,
      createdAt: Date.now(),
      qaStatus: 'pending',
      artifacts: [],
    });
  }

  if (roles.includes('devops') || roles.includes('executor')) {
    subtasks.push({
      id: `sub-${crypto.randomUUID().slice(0, 6)}`,
      title: 'Deployment & Delivery',
      description: 'Deploy to production, configure infrastructure, verify operation',
      status: 'pending',
      assignedAgentId: agents.find((a) => a.role === 'executor' || a.role === 'devops')?.id,
      parentTaskId: task.id,
      dependencies: subtasks
        .filter((s) => s.title.includes('Implementation') || s.title.includes('Content'))
        .map((s) => s.id),
      progress: 0,
      createdAt: Date.now(),
      qaStatus: 'pending',
      artifacts: [],
    });
  }

  // QA is always last
  subtasks.push({
    id: `sub-${crypto.randomUUID().slice(0, 6)}`,
    title: 'Final QA & Review',
    description: 'Comprehensive quality assurance and final review',
    status: 'pending',
    assignedAgentId: agents.find((a) => a.role === 'qa_engineer')?.id,
    parentTaskId: task.id,
    dependencies: subtasks.filter((s) => !s.title.includes('QA')).map((s) => s.id),
    progress: 0,
    createdAt: Date.now(),
    qaStatus: 'pending',
    artifacts: [],
  });

  return subtasks;
}

export async function broadcastToAgents(
  fromAgentId: string,
  content: string,
  taskId: string,
  priority: AgentMessage['priority'] = 'normal'
) {
  const store = useTaskAgentStore.getState();
  store.addMessage({
    id: crypto.randomUUID(),
    fromAgentId,
    type: 'system',
    content,
    timestamp: Date.now(),
    taskId,
    priority,
  });
}
