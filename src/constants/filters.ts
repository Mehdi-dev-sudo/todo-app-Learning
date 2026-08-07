import type { TaskFilter } from '@/types/task';

export const FILTERS: readonly TaskFilter[] = ['all', 'active', 'completed'];

export const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'All',
  active: 'Active',
  completed: 'Completed',
};
