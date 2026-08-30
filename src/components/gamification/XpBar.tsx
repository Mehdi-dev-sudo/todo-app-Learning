import styles from './XpBar.module.css';

interface XpBarProps {
  currentXp: number;
  targetXp: number;
  level: number;
  totalXp: number;
}

export function XpBar({ currentXp, targetXp, level, totalXp }: XpBarProps) {
  const progress = targetXp > 0 ? Math.min((currentXp / targetXp) * 100, 100) : 0;

  return (
    <div className={styles.wrapper}>
      <div className={styles.labels}>
        <span className={styles.label}>Level {level + 1}</span>
        <span className={styles.xpText}>{currentXp} / {targetXp} XP</span>
      </div>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={currentXp}
          aria-valuemin={0}
          aria-valuemax={targetXp}
          aria-label={`Level progress: ${currentXp} of ${targetXp} XP`}
        />
      </div>
      <div className={styles.total}>Total XP: {totalXp.toLocaleString()}</div>
    </div>
  );
}
