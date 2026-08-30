import { Check } from 'lucide-react';
import styles from './Logo.module.css';

/**
 * Brand logo with SVG checkmark.
 */
export function Logo() {
  return (
    <h1 className={styles.logo}>
      <span className={styles.iconWrap} aria-hidden="true">
        <Check size={28} strokeWidth={3} className={styles.icon} />
      </span>
      TaskMaster
    </h1>
  );
}
