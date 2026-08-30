import type { TaskPriority } from '@/types/task';

export const PRIORITY_ORDER: readonly TaskPriority[] = ['low', 'medium', 'high'];

export const DEFAULT_PRIORITY: TaskPriority = 'medium';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const PRIORITY_ICONS: Record<TaskPriority, string> = {
  low: '🟢',
  medium: '🟡',
  high: '🔴',
};

export const PRIORITY_WEIGHTS: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export const PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> =
  PRIORITY_ORDER.map(priority => ({
    value: priority,
    label: `${PRIORITY_LABELS[priority]} Priority`,
  }));
