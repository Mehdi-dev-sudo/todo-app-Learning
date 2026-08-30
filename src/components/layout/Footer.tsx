import { Check, ExternalLink, Mail } from 'lucide-react';
import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}>TaskMaster</span>
          <span className={styles.desc}>Professional Task Management</span>
        </div>
        <div className={styles.links}>
          <a
            href="https://github.com/Mehdi-dev-sudo/todo-app-learning"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            <ExternalLink size={14} /> <span>GitHub</span>
          </a>
          <a href="mailto:mehdi@code-watch.dev" className={styles.link}>
            <Mail size={14} /> <span>Contact</span>
          </a>
        </div>
        <p className={styles.copyright}>
          © {year} Mehdi Khorshidi. Built with love💛
        </p>
      </div>
    </footer>
  );
}
