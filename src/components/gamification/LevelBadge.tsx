import { Star } from 'lucide-react';
import styles from './LevelBadge.module.css';

interface LevelBadgeProps {
  level: number;
}

export function LevelBadge({ level }: LevelBadgeProps) {
  const getTier = (lvl: number) => {
    if (lvl >= 25) return { name: 'Legend', color: 'var(--violet)' };
    if (lvl >= 15) return { name: 'Master', color: 'var(--warning)' };
    if (lvl >= 10) return { name: 'Expert', color: 'var(--success)' };
    if (lvl >= 5) return { name: 'Skilled', color: 'var(--primary)' };
    return { name: 'Beginner', color: 'var(--text-secondary)' };
  };

  const tier = getTier(level);

  return (
    <div className={styles.badge} style={{ '--tier-color': tier.color } as React.CSSProperties}>
      <Star size={20} className={styles.starIcon} />
      <div className={styles.level}>{level}</div>
      <div className={styles.tier}>{tier.name}</div>
    </div>
  );
}
