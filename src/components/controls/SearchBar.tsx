import styles from './SearchBar.module.css';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className={styles.box}>
      <span className={styles.icon} aria-hidden="true">
        🔍
      </span>
      <label className="visually-hidden" htmlFor="search-input">
        Search tasks
      </label>
      <input
        id="search-input"
        className={styles.input}
        type="search"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder="Search tasks..."
        aria-label="Search tasks"
      />
    </div>
  );
}
