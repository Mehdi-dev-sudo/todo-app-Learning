import type { TaskCategory } from '@/types/task';

export const CATEGORIES: readonly TaskCategory[] = [
  'none',
  'work',
  'personal',
  'health',
  'finance',
  'learning',
  'errands',
];

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  none: 'No Category',
  work: 'Work',
  personal: 'Personal',
  health: 'Health',
  finance: 'Finance',
  learning: 'Learning',
  errands: 'Errands',
};

export const CATEGORY_ICONS: Record<TaskCategory, string> = {
  none: '📋',
  work: '💼',
  personal: '🏠',
  health: '💪',
  finance: '💰',
  learning: '📚',
  errands: '🛒',
};

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  none: 'var(--text-secondary)',
  work: 'var(--primary)',
  personal: 'var(--violet)',
  health: 'var(--success)',
  finance: 'var(--warning)',
  learning: 'var(--priority-low)',
  errands: 'var(--priority-medium)',
};

export const CATEGORY_OPTIONS: ReadonlyArray<{
  value: TaskCategory;
  label: string;
  icon: string;
}> = CATEGORIES.map(category => ({
  value: category,
  label: CATEGORY_LABELS[category],
  icon: CATEGORY_ICONS[category],
}));
