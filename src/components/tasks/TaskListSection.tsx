import { useMemo } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { filterTasks } from '@/utils/tasks';
import type { TaskFilter } from '@/types/task';
import { TaskList } from './TaskList';
import { EmptyState } from './EmptyState';
import styles from './TaskListSection.module.css';

interface TaskListSectionProps {
  filter: TaskFilter;
  query: string;
  onQueryChange: (query: string) => void;
}

export function TaskListSection({ filter, query, onQueryChange }: TaskListSectionProps) {
  const { tasks } = useTasksContext();
  const visibleTasks = useMemo(
    () => filterTasks(tasks, filter, query),
    [tasks, filter, query]
  );

  return (
    <section className={styles.section} aria-labelledby="tasks-heading">
      <h2 className="visually-hidden" id="tasks-heading">
        Task list
      </h2>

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
