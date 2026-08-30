import { FileText, Search, PartyPopper, Clock } from 'lucide-react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  filter: 'all' | 'active' | 'completed';
  hasTasks: boolean;
  hasQuery: boolean;
  onReset: () => void;
}

export function EmptyState({ filter, hasTasks, hasQuery, onReset }: EmptyStateProps) {
  let Icon = FileText;
  let heading = 'No tasks yet';
  let message = 'Add your first task above to get started.';
  let action: string | null = null;

  if (hasTasks && hasQuery) {
    Icon = Search;
    heading = 'No matching tasks';
    message = 'Try a different search term or clear your filters.';
    action = 'Clear search';
  } else if (filter === 'active') {
    Icon = PartyPopper;
    heading = 'All caught up!';
    message = 'There are no active tasks. Add a new one or enjoy the break.';
  } else if (filter === 'completed') {
    Icon = Clock;
    heading = 'Nothing completed yet';
    message = 'Tasks you complete will appear here. Keep going!';
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon size={48} strokeWidth={1.5} />
      </div>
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
