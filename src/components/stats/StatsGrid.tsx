import { BarChart3, RefreshCw, CheckCircle2, TrendingUp, AlertTriangle, Clock } from 'lucide-react';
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
        icon={<BarChart3 size={24} />}
        tone="primary"
        testId="stat-total"
      />
      <StatCard
        label="Active"
        value={stats.active}
        icon={<RefreshCw size={24} />}
        tone="warning"
        testId="stat-active"
      />
      <StatCard
        label="Completed"
        value={stats.completed}
        icon={<CheckCircle2 size={24} />}
        tone="success"
        testId="stat-completed"
      />
      <StatCard
        label="Progress"
        value={`${stats.progress}%`}
        icon={<TrendingUp size={24} />}
        tone="violet"
        testId="stat-progress"
      />
      <StatCard
        label="Overdue"
        value={stats.overdue}
        icon={<AlertTriangle size={24} />}
        tone="danger"
        testId="stat-overdue"
      />
      <StatCard
        label="Due Today"
        value={stats.dueToday}
        icon={<Clock size={24} />}
        tone="warning"
        testId="stat-due-today"
      />
    </div>
  );
}
