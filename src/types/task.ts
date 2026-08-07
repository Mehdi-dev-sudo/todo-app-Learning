export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskFilter = 'all' | 'active' | 'completed';

export interface Task {
  id: number;
  text: string;
  completed: boolean;
  priority: TaskPriority;
  createdAt: string;
}

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  progress: number;
}
