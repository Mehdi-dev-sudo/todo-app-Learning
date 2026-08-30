import styles from './EmptyState.module.css';

interface EmptyStateProps {
  filter: 'all' | 'active' | 'completed';
  hasTasks: boolean;
  hasQuery: boolean;
  onReset: () => void;
}

export function EmptyState({ filter, hasTasks, hasQuery, onReset }: EmptyStateProps) {
  let icon = '📋';
  let heading = 'No tasks yet';
  let message = 'Add your first task above to get started.';
  let action: string | null = null;

  if (hasTasks && hasQuery) {
    icon = '🔍';
    heading = 'No matching tasks';
    message = 'Try a different search term or clear your filters.';
    action = 'Clear search';
  } else if (filter === 'active') {
    icon = '🎉';
    heading = 'All caught up!';
    message = 'There are no active tasks. Add a new one or enjoy the break.';
  } else if (filter === 'completed') {
    icon = '⏳';
    heading = 'Nothing completed yet';
    message = 'Tasks you complete will appear here. Keep going!';
  }

  return (
    <div className={styles.wrapper}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <h3 className={styles.heading}>{heading}</h3>
      <p className={styles.message}>{message}</p>
      {action && (
        <button type="button" className={styles.reset} onClick={onReset}>
          {action}
        </button>
      )}
    </div>
  );
}
