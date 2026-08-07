import { FILTERS, FILTER_LABELS } from '@/constants/filters';
import type { TaskFilter } from '@/types/task';
import { cn } from '@/utils/cn';
import styles from './FilterTabs.module.css';

interface FilterTabsProps {
  active: TaskFilter;
  counts: Record<TaskFilter, number>;
  onChange: (filter: TaskFilter) => void;
}

export function FilterTabs({ active, counts, onChange }: FilterTabsProps) {
  return (
    <div className={styles.group} role="group" aria-label="Filter tasks">
      {FILTERS.map(filter => {
        const isActive = filter === active;
        return (
          <button
            key={filter}
            type="button"
            className={cn(styles.tab, isActive && styles.active)}
            aria-pressed={isActive}
            onClick={() => onChange(filter)}
          >
            <span>{FILTER_LABELS[filter]}</span>
            <span className={styles.count} aria-hidden="true">
              {counts[filter]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
