/**
 * OpenClaw SDK Integration Layer
 * Handles gateway API communication, WebSocket real-time updates,
 * session management, and agent messaging.
 */

import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';
import type { OrchestraTask, Agent, AgentMessage, RalphLoopState, OrchestraSession } from '@/types';

const { config } = useOrchestraStore.getState();

class OpenClawClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private sessionId: string | null = null;
  private gatewayUrl: string;
  private apiKey: string;

  constructor(gatewayUrl: string, apiKey: string) {
    this.gatewayUrl = gatewayUrl;
    this.apiKey = apiKey;
  }

  // ─── WebSocket Connection ───
  connect(sessionId?: string) {
    if (this.ws?.readyState === WebSocket.OPEN) return;
    this.sessionId = sessionId || null;

    const url = `${this.gatewayUrl.replace('http', 'ws')}/v1/stream?api_key=${this.apiKey}${sessionId ? `&session_id=${sessionId}` : ''}`;
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log('[OpenClaw] Connected to gateway');
      this.startHeartbeat();
      this.emit('connected', { sessionId: this.sessionId });
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        this.handleMessage(msg);
      } catch (e) {
        console.warn('[OpenClaw] Invalid message', e);
      }
    };

    this.ws.onclose = () => {
      console.log('[OpenClaw] Disconnected');
      this.stopHeartbeat();
      this.emit('disconnected', {});
      this.scheduleReconnect();
    };

    this.ws.onerror = (err) => {
      console.error('[OpenClaw] WebSocket error', err);
      this.emit('error', err);
    };
  }

  disconnect() {
    this.stopHeartbeat();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      console.log('[OpenClaw] Reconnecting...');
      this.connect(this.sessionId || undefined);
    }, 3000);
  }

  private startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      this.send({ type: 'ping', timestamp: Date.now() });
    }, 30000);
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
  }

  // ─── Message Handling ───
  private handleMessage(msg: any) {
    const { type, payload } = msg;
    this.emit(type, payload);

    switch (type) {
      case 'agent_status':
        useTaskAgentStore.getState().updateAgent(payload.agentId, payload.status);
        break;
      case 'agent_message':
        useTaskAgentStore.getState().addMessage(payload as AgentMessage);
        break;
      case 'task_progress':
        useTaskAgentStore.getState().updateTask(payload.taskId, { progress: payload.progress });
        break;
      case 'loop_state':
        useTaskAgentStore.getState().setLoopState(payload as RalphLoopState);
        break;
      case 'session_update':
        useTaskAgentStore.getState().setSession(payload as OrchestraSession);
        break;
      case 'cost_update':
        useTaskAgentStore.getState().updateSessionCost(payload.costDelta);
        break;
      case 'pong':
        break;
    }
  }

  // ─── Event System ───
  on(event: string, handler: (data: any) => void) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(handler);
    return () => this.off(event, handler);
  }

  off(event: string, handler: (data: any) => void) {
    this.listeners.get(event)?.delete(handler);
  }

  private emit(event: string, data: any) {
    this.listeners.get(event)?.forEach((h) => h(data));
  }

  // ─── Send Commands ───
  send(msg: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  // ─── REST API Helpers ───
  async api(endpoint: string, method = 'GET', body?: any) {
    const res = await fetch(`${this.gatewayUrl}/v1${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.apiKey,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`OpenClaw API error: ${res.status}`);
    return res.json();
  }

  // ─── High-Level Operations ───
  async startOrchestraTask(task: Partial<OrchestraTask>): Promise<{ sessionId: string; taskId: string }> {
    const result = await this.api('/orchestra/start', 'POST', {
      task,
      config: {
        maxAgents: config.maxAgents,
        qaEnabled: config.qaEnabled,
        autoRetry: config.autoRetry,
        costLimit: config.costLimit,
        timeoutMinutes: config.timeoutMinutes,
      },
    });
    this.sessionId = result.sessionId;
    this.connect(result.sessionId);
    return result;
  }

  async stopOrchestraTask(sessionId: string) {
    return this.api(`/orchestra/stop`, 'POST', { sessionId });
  }

  async pauseOrchestraTask(sessionId: string) {
    return this.api(`/orchestra/pause`, 'POST', { sessionId });
  }

  async resumeOrchestraTask(sessionId: string) {
    return this.api(`/orchestra/resume`, 'POST', { sessionId });
  }

  async sendAgentMessage(message: Omit<AgentMessage, 'id' | 'timestamp'>) {
    this.send({ type: 'agent_message', payload: { ...message, id: crypto.randomUUID(), timestamp: Date.now() } });
  }

  async getAgentTeam(): Promise<Agent[]> {
    return this.api('/agents');
  }

  async spawnAgent(role: Agent['role'], name: string, skills: string[]): Promise<Agent> {
    return this.api('/agents/spawn', 'POST', { role, name, skills });
  }

  async killAgent(agentId: string) {
    return this.api(`/agents/${agentId}/kill`, 'POST');
  }

  async getArtifacts(taskId: string) {
    return this.api(`/tasks/${taskId}/artifacts`);
  }

  async downloadArtifact(artifactId: string) {
    return this.api(`/artifacts/${artifactId}/download`);
  }
}

// Singleton instance
let clientInstance: OpenClawClient | null = null;

export function getOpenClawClient(): OpenClawClient {
  if (!clientInstance) {
    const { config } = useOrchestraStore.getState();
    clientInstance = new OpenClawClient(config.gatewayUrl, config.apiKey);
  }
  return clientInstance;
}

export function resetOpenClawClient() {
  clientInstance?.disconnect();
  clientInstance = null;
}

export function useOpenClaw() {
  const client = getOpenClawClient();
  return {
    client,
    connect: (sessionId?: string) => client.connect(sessionId),
    disconnect: () => client.disconnect(),
    startTask: (task: Partial<OrchestraTask>) => client.startOrchestraTask(task),
    stopTask: (sessionId: string) => client.stopOrchestraTask(sessionId),
    sendMessage: (msg: Omit<AgentMessage, 'id' | 'timestamp'>) => client.sendAgentMessage(msg),
    spawnAgent: (role: Agent['role'], name: string, skills: string[]) => client.spawnAgent(role, name, skills),
    on: (event: string, handler: (data: any) => void) => client.on(event, handler),
    api: (endpoint: string, method?: string, body?: any) => client.api(endpoint, method, body),
  };
}
