import { Medal, Lock } from 'lucide-react';
import styles from './AchievementsList.module.css';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
  unlocked: boolean;
  unlocked_at: string | null;
}

interface AchievementsListProps {
  achievements: Achievement[];
}

export function AchievementsList({ achievements }: AchievementsListProps) {
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className={styles.wrapper}>
      <h3 className={styles.heading}>
        <Medal size={20} /> Achievements ({unlockedCount}/{achievements.length})
      </h3>

      <div className={styles.grid}>
        {achievements.map(achievement => (
          <div
            key={achievement.id}
            className={`${styles.card} ${achievement.unlocked ? styles.unlocked : styles.locked}`}
            title={achievement.description}
          >
            <span className={styles.icon} aria-hidden="true">
              {achievement.unlocked ? achievement.icon : <Lock size={18} />}
            </span>
            <div className={styles.info}>
              <span className={styles.name}>{achievement.name}</span>
              <span className={styles.description}>{achievement.description}</span>
              <span className={styles.xp}>+{achievement.xp_reward} XP</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
