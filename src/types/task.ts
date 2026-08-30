export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskFilter = 'all' | 'active' | 'completed';

export type TaskSortBy = 'createdAt' | 'dueDate' | 'priority';

export type TaskCategory = 'none' | 'work' | 'personal' | 'health' | 'finance' | 'learning' | 'errands';

export interface Task {
  id: number;
  text: string;
  completed: boolean;
  priority: TaskPriority;
  createdAt: string;
  dueDate: string | null;
  category: TaskCategory;
  tags: string[];
}

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  progress: number;
  overdue: number;
  dueToday: number;
  dueThisWeek: number;
  byCategory: Record<TaskCategory, number>;
  byPriority: Record<TaskPriority, number>;
}
