import { useMemo } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { computeStats } from '@/utils/tasks';
import { StatsGrid } from './StatsGrid';
import { ProgressChart } from './ProgressChart';
import styles from './StatsSection.module.css';

/**
 * Statistics dashboard: stat cards plus the distribution chart.
 */
export function StatsSection() {
  const { tasks } = useTasksContext();
  const stats = useMemo(() => computeStats(tasks), [tasks]);

  return (
    <section className={styles.section} aria-labelledby="stats-heading">
      <h2 className="visually-hidden" id="stats-heading">
        Task statistics
      </h2>
      <StatsGrid stats={stats} />
      <ProgressChart stats={stats} />
    </section>
  );
}
