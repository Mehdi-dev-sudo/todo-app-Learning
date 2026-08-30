import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Save, X } from 'lucide-react';
import type { Task, TaskCategory, TaskPriority } from '@/types/task';
import { PRIORITY_OPTIONS } from '@/constants/priority';
import { CATEGORY_OPTIONS } from '@/constants/category';
import styles from './TaskItemEdit.module.css';

interface TaskItemEditProps {
  task: Task;
  onSave: (text: string) => void;
  onCancel: () => void;
}

export function TaskItemEdit({ task, onSave, onCancel }: TaskItemEditProps) {
  const [text, setText] = useState(task.text);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [category, setCategory] = useState<TaskCategory>(task.category);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          value={text}
          onChange={event => setText(event.target.value)}
          maxLength={280}
          autoFocus
          aria-label={`Edit task text for "${task.text}"`}
        />
        <div className={styles.options}>
          <select
            className={styles.select}
            value={priority}
            onChange={event => setPriority(event.target.value as TaskPriority)}
            aria-label="Task priority"
          >
            {PRIORITY_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            value={category}
            onChange={event => setCategory(event.target.value as TaskCategory)}
            aria-label="Task category"
          >
            {CATEGORY_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.icon} {option.label}
              </option>
            ))}
          </select>
          <input
            className={styles.dateInput}
            type="date"
            value={dueDate}
            onChange={event => setDueDate(event.target.value)}
            aria-label="Task due date"
          />
        </div>
      </div>
      <div className={styles.actions}>
        <button type="submit" className={`${styles.actionBtn} ${styles.saveBtn}`} aria-label="Save changes">
          <Save size={16} />
        </button>
        <button type="button" className={`${styles.actionBtn} ${styles.cancelBtn}`} aria-label="Cancel editing" onClick={onCancel}>
          <X size={16} />
        </button>
      </div>
    </form>
  );
}
