import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { useTasksContext } from '@/context/TasksContext';
import { computeStats } from '@/utils/tasks';
import { StatsGrid } from './StatsGrid';
import { ProgressChart } from './ProgressChart';
import styles from './StatsSection.module.css';

export function StatsSection() {
  const { tasks } = useTasksContext();
  const stats = useMemo(() => computeStats(tasks), [tasks]);

  return (
    <section className={styles.section} aria-labelledby="stats-heading">
      <h2 className={styles.sectionTitle} id="stats-heading">
        <BarChart3 size={22} /> Dashboard
      </h2>
      <StatsGrid stats={stats} />
      <div className={styles.chartRow}>
        <ProgressChart stats={stats} />
      </div>
    </section>
  );
}
