import { Flame, Zap, Sparkles } from 'lucide-react';
import styles from './StreakCard.module.css';

interface StreakCardProps {
  current: number;
  longest: number;
}

export function StreakCard({ current, longest }: StreakCardProps) {
  const Icon = current >= 7 ? Flame : current >= 3 ? Zap : Sparkles;

  return (
    <div className={styles.card}>
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon size={28} />
      </div>
      <div className={styles.info}>
        <div className={styles.streakCount}>
          {current} <span className={styles.streakLabel}>day{current !== 1 ? 's' : ''}</span>
        </div>
        <div className={styles.streakTitle}>Current Streak</div>
        <div className={styles.bestStreak}>Best: {longest} day{longest !== 1 ? 's' : ''}</div>
      </div>
    </div>
  );
}
