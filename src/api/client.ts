const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';

// ============================================
// HTTP Client
// ============================================

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ============================================
// Task API
// ============================================

export interface ApiTask {
  id: string;
  text: string;
  completed: number;
  priority: 'low' | 'medium' | 'high';
  category: string;
  due_date: string | null;
  tags: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export const taskApi = {
  getAll: (userId = 'default') => request<ApiTask[]>(`/tasks?user_id=${userId}`),

  create: (data: { text: string; priority?: string; category?: string; due_date?: string | null; tags?: string[] }) =>
    request<{ task: ApiTask; gamification: any }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Record<string, any>) =>
    request<ApiTask>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  toggle: (id: string) =>
    request<{ task: ApiTask; gamification: any }>(`/tasks/${id}/toggle`, { method: 'PATCH' }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/tasks/${id}`, { method: 'DELETE' }),

  clearCompleted: () =>
    request<{ success: boolean }>('/tasks/completed', { method: 'DELETE', body: '{}' }),
};

// ============================================
// Gamification API
// ============================================

export interface GamificationProfile {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  totalTasksCompleted: number;
  totalTasksCreated: number;
  xpForNextLevel: number;
  xpForCurrentLevel: number;
  progressToNextLevel: number;
  achievements: Array<{
    id: string;
    name: string;
    description: string;
    icon: string;
    xp_reward: number;
    requirement_type: string;
    requirement_value: number;
    unlocked: boolean;
    unlocked_at: string | null;
  }>;
  dailyGoal: {
    completed: number;
    target: number;
    bonusXp: number;
    achieved: boolean;
  };
}

export const gamificationApi = {
  getProfile: () => request<GamificationProfile>('/gamification/profile'),
  claimDailyGoal: () => request<any>('/gamification/daily-goal', { method: 'POST', body: '{}' }),
};

// ============================================
// AI Planner API
// ============================================

export interface PlannerTask {
  id: string;
  text: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  due_date: string | null;
  created_at: string;
  score: number;
  reason: string;
  urgency: number;
  importance: number;
  freshness: number;
}

export const plannerApi = {
  getTodayPlan: () => request<PlannerTask[]>('/planner/today'),
  getHistory: (days = 7) => request<any[]>(`/planner/history?days=${days}`),
};

// ============================================
// WebSocket Client
// ============================================

export type WSEventType =
  | 'task_created'
  | 'task_updated'
  | 'task_toggled'
  | 'task_deleted'
  | 'tasks_cleared'
  | 'collaborator_joined'
  | 'collaborator_left'
  | 'cursor_update'
  | 'task_editing'
  | 'task_stop_editing'
  | 'collaborators_list';

export interface WSEvent {
  type: WSEventType;
  [key: string]: any;
}

export class WsClient {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<(event: WSEvent) => void>>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private userInfo: { id: string; name: string; color: string } | null = null;

  connect(userInfo: { id: string; name: string; color: string }) {
    this.userInfo = userInfo;

    try {
      this.ws = new WebSocket(WS_BASE);

      this.ws.onopen = () => {
        this.ws?.send(JSON.stringify({ type: 'join', ...userInfo }));
        this.emit({ type: 'connected' } as any);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as WSEvent;
          this.emit(data);
        } catch { /* ignore parse errors */ }
      };

      this.ws.onclose = () => {
        this.reconnectTimer = setTimeout(() => {
          if (this.userInfo) this.connect(this.userInfo);
        }, 3000);
      };

      this.ws.onerror = () => {
        // Will trigger onclose
      };
    } catch {
      // WebSocket not available or server not running
    }
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }

  send(message: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  on(type: WSEventType | string, callback: (event: WSEvent) => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(callback);
    return () => { this.listeners.get(type)?.delete(callback); };
  }

  private emit(event: WSEvent) {
    this.listeners.get(event.type)?.forEach(cb => cb(event));
    this.listeners.get('*')?.forEach(cb => cb(event));
  }
}

export const wsClient = new WsClient();
