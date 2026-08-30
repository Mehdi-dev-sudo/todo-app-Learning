import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import styles from './StatCard.module.css';

type StatTone = 'primary' | 'warning' | 'success' | 'violet' | 'danger';

const TONE_CLASS: Record<StatTone, string> = {
  primary: styles.primary,
  warning: styles.warning,
  success: styles.success,
  violet: styles.violet,
  danger: styles.danger,
};

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone: StatTone;
  testId?: string;
}

export function StatCard({ label, value, icon, tone, testId }: StatCardProps) {
  return (
    <div className={cn(styles.card, TONE_CLASS[tone])}>
      <div className={styles.iconWrap} aria-hidden="true">
        {icon}
      </div>
      <div className={styles.info}>
        <span className={styles.value} data-testid={testId}>
          {value}
        </span>
        <span className={styles.label}>{label}</span>
      </div>
    </div>
  );
}
