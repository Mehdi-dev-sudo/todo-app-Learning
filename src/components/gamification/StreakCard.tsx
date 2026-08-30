import styles from './StreakCard.module.css';

interface StreakCardProps {
  current: number;
  longest: number;
}

export function StreakCard({ current, longest }: StreakCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.fireIcon} aria-hidden="true">
        {current >= 7 ? '🔥' : current >= 3 ? '⚡' : '✨'}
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
