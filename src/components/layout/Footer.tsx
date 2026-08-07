import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <p>
        TaskMaster · Built with React, TypeScript &amp; Vite · © {year}
      </p>
    </footer>
  );
}
