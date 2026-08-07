import { Logo } from '@/components/common/Logo';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <Logo />
      <p className={styles.tagline}>Professional Task Management System</p>
    </header>
  );
}
