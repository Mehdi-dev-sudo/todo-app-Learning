import styles from './Logo.module.css';

/**
 * Brand logo - keeps the signature gradient checkmark mark.
 */
export function Logo() {
  return (
    <h1 className={styles.logo}>
      <span className={styles.icon} aria-hidden="true">
        ✓
      </span>
      TaskMaster
    </h1>
  );
}

// Only the default export matters; named export for testability.
