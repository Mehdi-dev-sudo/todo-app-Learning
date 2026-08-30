import { Check, ExternalLink, Mail } from 'lucide-react';
import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}><Check size={16} /> TaskMaster</span>
          <span className={styles.desc}>Professional Task Management</span>
        </div>
        <div className={styles.links}>
          <a
            href="https://github.com/Mehdi-dev-sudo/todo-app-learning"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            <ExternalLink size={14} /> GitHub
          </a>
          <a href="mailto:mehdi@code-watch.dev" className={styles.link}>
            <Mail size={14} /> Contact
          </a>
        </div>
        <p className={styles.copyright}>
          © {year} Mehdi Khorshidi. Built with React, TypeScript &amp; Vite.
        </p>
      </div>
    </footer>
  );
}
