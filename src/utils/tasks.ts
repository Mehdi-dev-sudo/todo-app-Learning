import type { Task, TaskFilter, TaskStats } from '@/types/task';

/**
 * Compute aggregate statistics for a list of tasks.
 */
export function computeStats(tasks: readonly Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, active, completed, progress };
}

/**
 * Apply a status filter and a case-insensitive text query.
 */
export function filterTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
  query: string
): Task[] {
  const normalizedQuery = query.trim().toLowerCase();

  return tasks.filter(task => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;

    if (normalizedQuery && !task.text.toLowerCase().includes(normalizedQuery)) {
      return false;
    }

    return true;
  });
}
