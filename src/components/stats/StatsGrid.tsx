import type { TaskStats } from '@/types/task';
import { StatCard } from './StatCard';
import styles from './StatsGrid.module.css';

interface StatsGridProps {
  stats: TaskStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className={styles.grid}>
      <StatCard
        label="Total Tasks"
        value={stats.total}
        icon="📊"
        tone="primary"
        testId="stat-total"
      />
      <StatCard
        label="Active"
        value={stats.active}
        icon="🔄"
        tone="warning"
        testId="stat-active"
      />
      <StatCard
        label="Completed"
        value={stats.completed}
        icon="✅"
        tone="success"
        testId="stat-completed"
      />
      <StatCard
        label="Progress"
        value={`${stats.progress}%`}
        icon="📈"
        tone="violet"
        testId="stat-progress"
      />
      <StatCard
        label="Overdue"
        value={stats.overdue}
        icon="⚠️"
        tone="danger"
        testId="stat-overdue"
      />
      <StatCard
        label="Due Today"
        value={stats.dueToday}
        icon="⏰"
        tone="warning"
        testId="stat-due-today"
      />
    </div>
  );
}
