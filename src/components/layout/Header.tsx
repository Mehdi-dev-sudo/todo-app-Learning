import { Undo2 } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useTasksContext } from '@/context/TasksContext';
import { computeStats } from '@/utils/tasks';
import styles from './Header.module.css';

export function Header() {
  const { tasks, canUndo, undo } = useTasksContext();
  const stats = computeStats(tasks);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Logo />
          <p className={styles.tagline}>Professional Task Management</p>
        </div>
        <div className={styles.headerActions}>
          {canUndo && (
            <button
              type="button"
              className={styles.undoButton}
              onClick={undo}
              aria-label="Undo last action"
            >
              <Undo2 size={16} />
              <span className={styles.undoLabel}>Undo</span>
            </button>
          )}
          <div className={styles.progressIndicator}>
            <div className={styles.progressRing}>
              <svg viewBox="0 0 36 36" className={styles.progressSvg}>
                <path
                  className={styles.progressBg}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={styles.progressFill}
                  strokeDasharray={`${stats.progress}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className={styles.progressText}>{stats.progress}%</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
