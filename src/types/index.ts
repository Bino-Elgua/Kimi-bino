/**
 * Aether Orchestra - Core Type Definitions
 * 2026 OpenClaw Agent Orchestration System
 */

export interface OrchestraTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'orchestrating' | 'in_progress' | 'qa_review' | 'complete' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: number;
  completedAt?: number;
  estimatedDuration?: number;
  actualDuration?: number;
  costEstimate?: number;
  costActual?: number;
  progress: number; // 0-100
  subtasks: SubTask[];
  assignedAgents: string[];
  artifacts: TaskArtifact[];
  tags: string[];
  source: 'text' | 'voice' | 'api';
  metadata: Record<string, unknown>;
}

export interface SubTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'complete' | 'failed' | 'blocked';
  assignedAgentId?: string;
  parentTaskId: string;
  dependencies: string[];
  progress: number;
  createdAt: number;
  completedAt?: number;
  qaStatus: 'pending' | 'passed' | 'failed' | 'in_review';
  artifacts: TaskArtifact[];
}

export interface TaskArtifact {
  id: string;
  type: 'file' | 'code' | 'document' | 'image' | 'data' | 'link';
  name: string;
  url?: string;
  content?: string;
  mimeType?: string;
  size?: number;
  createdAt: number;
  agentId?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  avatar: string;
  color: string;
  status: 'idle' | 'working' | 'thinking' | 'error' | 'offline';
  currentTaskId?: string;
  skills: string[];
  performance: AgentPerformance;
  heartbeat: AgentHeartbeat;
  personality: AgentPersonality;
  costPerMinute: number;
  totalCost: number;
  tasksCompleted: number;
  qaScore: number; // 0-100
}

export type AgentRole =
  | 'orchestrator'
  | 'researcher'
  | 'coder'
  | 'writer'
  | 'designer'
  | 'qa_engineer'
  | 'executor'
  | 'analyst'
  | 'devops'
  | 'security';

export interface AgentPerformance {
  speed: number;      // 0-100
  accuracy: number;   // 0-100
  creativity: number; // 0-100
  reliability: number; // 0-100
}

export interface AgentHeartbeat {
  lastPing: number;
  intervalMs: number;
  status: 'healthy' | 'warning' | 'critical' | 'dead';
  latencyMs: number;
  uptimePercent: number;
}

export interface AgentPersonality {
  tone: string;
  emoji: string;
  greeting: string;
  signature: string;
}

export interface AgentMessage {
  id: string;
  fromAgentId: string;
  toAgentId?: string; // if undefined, broadcast
  type: 'task_assignment' | 'status_update' | 'question' | 'answer' | 'artifact' | 'qa_result' | 'heartbeat' | 'system';
  content: string;
  timestamp: number;
  taskId?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  metadata?: Record<string, unknown>;
}

export interface RalphLoopState {
  isRunning: boolean;
  currentIteration: number;
  lastHeartbeat: number;
  nextHeartbeat: number;
  tasksFile: string;     // tasks.md content
  progressFile: string;  // progress.md content
  planFile: string;     // IMPLEMENTATION_PLAN.md content
  heartbeatFile: string; // HEARTBEAT.md content
  memoryFile: string;   // MEMORY.md content
  activeAgents: string[];
  completedAgents: string[];
  blockedAgents: string[];
  globalStatus: 'initializing' | 'running' | 'pausing' | 'paused' | 'completing' | 'complete';
}

export interface OrchestraSession {
  id: string;
  taskId: string;
  createdAt: number;
  updatedAt: number;
  agents: Agent[];
  messages: AgentMessage[];
  loopState: RalphLoopState;
  totalCost: number;
  completionPercent: number;
  qaGateStatus: 'pending' | 'in_progress' | 'passed' | 'failed';
}

export interface OpenClawConfig {
  gatewayUrl: string;
  apiKey: string;
  workspaceId: string;
  maxAgents: number;
  heartbeatIntervalMs: number;
  qaEnabled: boolean;
  autoRetry: boolean;
  costLimit: number;
  timeoutMinutes: number;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  tier: 'free' | 'pro' | 'enterprise';
  usageThisMonth: {
    tasksCreated: number;
    agentMinutes: number;
    cost: number;
  };
  limits: {
    maxTasksPerMonth: number;
    maxAgentsPerTask: number;
    maxCostPerMonth: number;
  };
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'auto';
  animationsEnabled: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  voiceInputEnabled: boolean;
  arModeEnabled: boolean;
  language: string;
  notifications: boolean;
  autoSave: boolean;
}

export interface HardwareState {
  gyroscope: {
    alpha: number;
    beta: number;
    gamma: number;
    enabled: boolean;
  };
  ambientLight: {
    value: number;
    enabled: boolean;
  };
  microphone: {
    isListening: boolean;
    volume: number;
    enabled: boolean;
  };
  haptics: {
    supported: boolean;
    enabled: boolean;
  };
  wakeLock: {
    active: boolean;
    enabled: boolean;
  };
}

export type ViewState =
  | 'splash'
  | 'dashboard'
  | 'task_input'
  | 'orchestra_live'
  | 'agent_portal'
  | 'celebration'
  | 'settings'
  | 'history';
