import { useState } from 'react';
import type { FormEvent } from 'react';
import { DEFAULT_PRIORITY, PRIORITY_OPTIONS } from '@/constants/priority';
import type { TaskPriority } from '@/types/task';
import styles from './TaskForm.module.css';

interface TaskFormProps {
  onAdd: (text: string, priority: TaskPriority) => void;
}

export function TaskForm({ onAdd }: TaskFormProps) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(DEFAULT_PRIORITY);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    onAdd(trimmed, priority);
    setText('');
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.group}>
        <label className="visually-hidden" htmlFor="task-input">
          Task description
        </label>
        <input
          id="task-input"
          className={styles.input}
          type="text"
          value={text}
          onChange={event => setText(event.target.value)}
          placeholder="What needs to be done?"
          autoComplete="off"
          maxLength={280}
          required
        />

        <label className="visually-hidden" htmlFor="task-priority">
          Priority
        </label>
        <select
          id="task-priority"
          className={styles.priority}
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

        <button type="submit" className={styles.submit}>
          <span aria-hidden="true">+</span> Add Task
        </button>
      </div>
    </form>
  );
}
