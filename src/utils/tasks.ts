import type {
  Task,
  TaskCategory,
  TaskFilter,
  TaskPriority,
  TaskSortBy,
  TaskStats,
} from '@/types/task';
import { PRIORITY_WEIGHTS } from '@/constants/priority';

/**
 * Compute aggregate statistics for a list of tasks.
 */
export function computeStats(tasks: readonly Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekEnd = new Date(todayStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  let overdue = 0;
  let dueToday = 0;
  let dueThisWeek = 0;

  const byCategory: Record<TaskCategory, number> = {
    none: 0,
    work: 0,
    personal: 0,
    health: 0,
    finance: 0,
    learning: 0,
    errands: 0,
  };

  const byPriority: Record<TaskPriority, number> = {
    low: 0,
    medium: 0,
    high: 0,
  };

  for (const task of tasks) {
    byCategory[task.category]++;
    byPriority[task.priority]++;

    if (task.dueDate && !task.completed) {
      const due = new Date(task.dueDate);
      if (due < todayStart) {
        overdue++;
      } else if (due >= todayStart && due < weekEnd) {
        dueThisWeek++;
      }
      if (
        due.getFullYear() === todayStart.getFullYear() &&
        due.getMonth() === todayStart.getMonth() &&
        due.getDate() === todayStart.getDate()
      ) {
        dueToday++;
      }
    }
  }

  return { total, active, completed, progress, overdue, dueToday, dueThisWeek, byCategory, byPriority };
}

/**
 * Sort tasks by the given criteria.
 */
export function sortTasks(
  tasks: Task[],
  sortBy: TaskSortBy,
  reversed = false
): Task[] {
  const sorted = [...tasks].sort((a, b) => {
    switch (sortBy) {
      case 'createdAt':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

      case 'dueDate': {
        // Tasks without due dates go to the end
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }

      case 'priority':
        return PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority];

      default:
        return 0;
    }
  });

  return reversed ? sorted.reverse() : sorted;
}

/**
 * Apply a status filter and a case-insensitive text query.
 */
export function filterTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
  query: string,
  category?: TaskCategory
): Task[] {
  const normalizedQuery = query.trim().toLowerCase();

  return tasks.filter(task => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;

    if (category && category !== 'none' && task.category !== category) {
      return false;
    }

    if (normalizedQuery) {
      const matchesText = task.text.toLowerCase().includes(normalizedQuery);
      const matchesTag = task.tags.some(tag =>
        tag.toLowerCase().includes(normalizedQuery)
      );
      if (!matchesText && !matchesTag) return false;
    }

    return true;
  });
}

/**
 * Check if a task is overdue (due date has passed and task is not completed).
 */
export function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.completed) return false;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return new Date(task.dueDate) < todayStart;
}

/**
 * Check if a task is due today.
 */
export function isDueToday(task: Task): boolean {
  if (!task.dueDate) return false;
  const now = new Date();
  const due = new Date(task.dueDate);
  return (
    due.getFullYear() === now.getFullYear() &&
    due.getMonth() === now.getMonth() &&
    due.getDate() === now.getDate()
  );
}
