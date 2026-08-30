import styles from './DailyGoal.module.css';

interface DailyGoalProps {
  completed: number;
  target: number;
  bonusXp: number;
  achieved: boolean;
  onClaim: () => void;
}

export function DailyGoal({ completed, target, bonusXp, achieved, onClaim }: DailyGoalProps) {
  const progress = Math.min((completed / target) * 100, 100);

  return (
    <div className={`${styles.card} ${achieved ? styles.achieved : ''}`}>
      <div className={styles.header}>
        <span className={styles.icon} aria-hidden="true">🎯</span>
        <span className={styles.title}>Daily Goal</span>
      </div>
      <div className={styles.progress}>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
        <span className={styles.progressText}>{completed}/{target} tasks</span>
      </div>
      {achieved ? (
        <button type="button" className={styles.claimButton} onClick={onClaim}>
          🎉 Claim +{bonusXp} XP!
        </button>
      ) : (
        <div className={styles.hint}>
          Complete {target - completed} more to earn +{bonusXp} XP
        </div>
      )}
    </div>
  );
}
