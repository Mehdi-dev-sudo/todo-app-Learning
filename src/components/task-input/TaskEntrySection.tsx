import { useCallback, useMemo } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { useToast } from '@/context/ToastContext';
import { computeStats } from '@/utils/tasks';
import type { TaskFilter, TaskPriority } from '@/types/task';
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
}

export function TaskEntrySection({
  filter,
  onFilterChange,
  query,
  onQueryChange,
}: TaskEntrySectionProps) {
  const { tasks, addTask, clearCompleted } = useTasksContext();
  const { showToast } = useToast();
  const stats = useMemo(() => computeStats(tasks), [tasks]);

  const handleAdd = useCallback(
    (text: string, priority: TaskPriority) => {
      addTask(text, priority);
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
