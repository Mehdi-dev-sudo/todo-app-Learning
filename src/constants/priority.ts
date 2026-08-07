import type { TaskPriority } from '@/types/task';

export const PRIORITY_ORDER: readonly TaskPriority[] = ['low', 'medium', 'high'];

export const DEFAULT_PRIORITY: TaskPriority = 'medium';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> =
  PRIORITY_ORDER.map(priority => ({
    value: priority,
    label: `${PRIORITY_LABELS[priority]} Priority`,
  }));
