import { useCallback, useMemo } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { useToast } from '@/context/ToastContext';
import { computeStats } from '@/utils/tasks';
import type { TaskCategory, TaskFilter, TaskPriority, TaskSortBy } from '@/types/task';
import { TaskForm } from './TaskForm';
import { SearchBar } from '@/components/controls/SearchBar';
import { FilterTabs } from '@/components/controls/FilterTabs';
import { ClearCompletedButton } from '@/components/controls/ClearCompletedButton';
import { DataActions } from '@/components/controls/DataActions';
import styles from './TaskEntrySection.module.css';

interface TaskEntrySectionProps {
  filter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  query: string;
  onQueryChange: (query: string) => void;
  sortBy: TaskSortBy;
  onSortChange: (sort: TaskSortBy) => void;
  category: TaskCategory;
  onCategoryChange: (category: TaskCategory) => void;
}

export function TaskEntrySection({
  filter,
  onFilterChange,
  query,
  onQueryChange,
  sortBy,
  onSortChange,
  category,
  onCategoryChange,
}: TaskEntrySectionProps) {
  const { tasks, addTask, clearCompleted } = useTasksContext();
  const { showToast } = useToast();
  const stats = useMemo(() => computeStats(tasks), [tasks]);

  const handleAdd = useCallback(
    (text: string, priority: TaskPriority, options?: { category?: TaskCategory; dueDate?: string | null }) => {
      addTask(text, priority, options);
      showToast('Task added!');
    },
    [addTask, showToast]
  );

  const handleClear = useCallback(() => {
    clearCompleted();
    showToast('Completed tasks cleared.');
  }, [clearCompleted, showToast]);

  return (
    <section className={styles.section} aria-labelledby="entry-heading">
      <h2 className="visually-hidden" id="entry-heading">
        Add and manage tasks
      </h2>

      <TaskForm onAdd={handleAdd} />

      <div className={styles.controls}>
        <SearchBar value={query} onChange={onQueryChange} />
        <FilterTabs
          active={filter}
          onChange={onFilterChange}
          counts={{
            all: stats.total,
            active: stats.active,
            completed: stats.completed,
          }}
        />
        <SortControl sortBy={sortBy} onSortChange={onSortChange} />
        <CategoryFilter category={category} onCategoryChange={onCategoryChange} />
        <div className={styles.actions}>
          <ClearCompletedButton
            completedCount={stats.completed}
            onClear={handleClear}
          />
          <DataActions />
        </div>
      </div>
    </section>
  );
}

const SORT_OPTIONS: ReadonlyArray<{ value: TaskSortBy; label: string; icon: string }> = [
  { value: 'createdAt', label: 'Date Created', icon: '📅' },
  { value: 'dueDate', label: 'Due Date', icon: '⏰' },
  { value: 'priority', label: 'Priority', icon: '🎯' },
];

function SortControl({
  sortBy,
  onSortChange,
}: {
  sortBy: TaskSortBy;
  onSortChange: (sort: TaskSortBy) => void;
}) {
  return (
    <div className={styles.sortControl}>
      <label className={styles.sortLabel} htmlFor="task-sort">
        <span aria-hidden="true">📊</span> Sort:
      </label>
      <select
        id="task-sort"
        className={styles.sortSelect}
        value={sortBy}
        onChange={event => onSortChange(event.target.value as TaskSortBy)}
        aria-label="Sort tasks by"
      >
        {SORT_OPTIONS.map(option => (
          <option key={option.value} value={option.value}>
            {option.icon} {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const CATEGORY_FILTER_OPTIONS: ReadonlyArray<{ value: TaskCategory; label: string; icon: string }> = [
  { value: 'none', label: 'All Categories', icon: '📋' },
  { value: 'work', label: 'Work', icon: '💼' },
  { value: 'personal', label: 'Personal', icon: '🏠' },
  { value: 'health', label: 'Health', icon: '💪' },
  { value: 'finance', label: 'Finance', icon: '💰' },
  { value: 'learning', label: 'Learning', icon: '📚' },
  { value: 'errands', label: 'Errands', icon: '🛒' },
];

function CategoryFilter({
  category,
  onCategoryChange,
}: {
  category: TaskCategory;
  onCategoryChange: (category: TaskCategory) => void;
}) {
  return (
    <div className={styles.sortControl}>
      <label className={styles.sortLabel} htmlFor="task-category-filter">
        <span aria-hidden="true">🏷️</span> Category:
      </label>
      <select
        id="task-category-filter"
        className={styles.sortSelect}
        value={category}
        onChange={event => onCategoryChange(event.target.value as TaskCategory)}
        aria-label="Filter by category"
      >
        {CATEGORY_FILTER_OPTIONS.map(option => (
          <option key={option.value} value={option.value}>
            {option.icon} {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
