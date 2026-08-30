import { useMemo } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { filterTasks, sortTasks } from '@/utils/tasks';
import type { TaskCategory, TaskFilter, TaskSortBy } from '@/types/task';
import { TaskList } from './TaskList';
import { EmptyState } from './EmptyState';
import styles from './TaskListSection.module.css';

interface TaskListSectionProps {
  filter: TaskFilter;
  query: string;
  onQueryChange: (query: string) => void;
  sortBy: TaskSortBy;
  category: TaskCategory;
}

export function TaskListSection({ filter, query, onQueryChange, sortBy, category }: TaskListSectionProps) {
  const { tasks } = useTasksContext();
  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(tasks, filter, query, category);
    return sortTasks(filtered, sortBy);
  }, [tasks, filter, query, sortBy, category]);

  return (
    <section className={styles.section} aria-labelledby="tasks-heading">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading} id="tasks-heading">
          Tasks
        </h2>
        <span className={styles.count}>
          {visibleTasks.length} task{visibleTasks.length !== 1 ? 's' : ''}
        </span>
      </div>

      {visibleTasks.length > 0 ? (
        <TaskList tasks={visibleTasks} />
      ) : (
        <EmptyState
          filter={filter}
          hasTasks={tasks.length > 0}
          hasQuery={query.trim().length > 0}
          onReset={() => onQueryChange('')}
        />
      )}
    </section>
  );
}
