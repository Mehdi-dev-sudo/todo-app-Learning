import type { Task, TaskPriority } from '@/types/task';

const PRIORITY_VALUES: readonly TaskPriority[] = ['low', 'medium', 'high'];

function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string' && PRIORITY_VALUES.includes(value as TaskPriority);
}

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;

  const task = value as Record<string, unknown>;
  return (
    typeof task.id === 'number' &&
    typeof task.text === 'string' &&
    typeof task.completed === 'boolean' &&
    isTaskPriority(task.priority) &&
    typeof task.createdAt === 'string'
  );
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

  return data.filter(isTask);
}
