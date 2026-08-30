import type { Task, TaskCategory, TaskPriority } from '@/types/task';

const PRIORITY_VALUES: readonly TaskPriority[] = ['low', 'medium', 'high'];
const CATEGORY_VALUES: readonly TaskCategory[] = [
  'none', 'work', 'personal', 'health', 'finance', 'learning', 'errands',
];

function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string' && PRIORITY_VALUES.includes(value as TaskPriority);
}

function isTaskCategory(value: unknown): value is TaskCategory {
  return typeof value === 'string' && CATEGORY_VALUES.includes(value as TaskCategory);
}

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;

  const task = value as Record<string, unknown>;
  if (
    typeof task.id !== 'number' ||
    typeof task.text !== 'string' ||
    typeof task.completed !== 'boolean' ||
    !isTaskPriority(task.priority) ||
    typeof task.createdAt !== 'string'
  ) {
    return false;
  }

  // Normalize optional fields for backward compatibility
  if (task.dueDate !== null && task.dueDate !== undefined && typeof task.dueDate !== 'string') {
    return false;
  }
  if (task.category !== undefined && !isTaskCategory(task.category)) {
    return false;
  }
  if (task.tags !== undefined && !Array.isArray(task.tags)) {
    return false;
  }

  return true;
}

/**
 * Normalize a raw imported task to ensure all fields exist.
 */
function normalizeTask(raw: Record<string, unknown>): Task {
  return {
    id: raw.id as number,
    text: raw.text as string,
    completed: raw.completed as boolean,
    priority: raw.priority as TaskPriority,
    createdAt: raw.createdAt as string,
    dueDate: (raw.dueDate as string) ?? null,
    category: (raw.category as TaskCategory) ?? 'none',
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : [],
  };
}

/**
 * Parse and validate JSON into an array of tasks.
 * Invalid entries are silently dropped so a malformed file cannot
 * corrupt application state.
 */
export function parseTasksJson(text: string): Task[] {
  const data: unknown = JSON.parse(text);

  if (!Array.isArray(data)) {
    throw new Error('Imported file is not a task list.');
  }

  return data.filter(isTask).map(item => normalizeTask(item as unknown as Record<string, unknown>));
}
