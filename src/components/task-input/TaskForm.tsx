import { useState } from 'react';
import type { FormEvent } from 'react';
import { Settings, Plus } from 'lucide-react';
import { DEFAULT_PRIORITY, PRIORITY_OPTIONS } from '@/constants/priority';
import { CATEGORY_OPTIONS } from '@/constants/category';
import type { TaskCategory, TaskPriority } from '@/types/task';
import styles from './TaskForm.module.css';

interface TaskFormProps {
  onAdd: (
    text: string,
    priority: TaskPriority,
    options?: { category?: TaskCategory; dueDate?: string | null }
  ) => void;
}

export function TaskForm({ onAdd }: TaskFormProps) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(DEFAULT_PRIORITY);
  const [category, setCategory] = useState<TaskCategory>('none');
  const [dueDate, setDueDate] = useState('');
  const [showOptions, setShowOptions] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    onAdd(trimmed, priority, {
      category: category !== 'none' ? category : undefined,
      dueDate: dueDate || null,
    });
    setText('');
    setDueDate('');
    setCategory('none');
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.mainRow}>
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

        <button type="submit" className={styles.submit}>
          <Plus size={18} /> Add Task
        </button>
      </div>

      <div className={styles.optionsRow}>          <button
            type="button"
            className={styles.optionsToggle}
            onClick={() => setShowOptions(!showOptions)}
            aria-expanded={showOptions}
          >
            <Settings size={14} /> Options
          </button>
      </div>

      {showOptions && (
        <div className={styles.options}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="task-priority">
              Priority
            </label>
            <select
              id="task-priority"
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
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="task-category">
              Category
            </label>
            <select
              id="task-category"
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
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="task-due-date">
              Due Date
            </label>
            <input
              id="task-due-date"
              className={styles.dateInput}
              type="date"
              value={dueDate}
              onChange={event => setDueDate(event.target.value)}
              aria-label="Task due date"
            />
          </div>
        </div>
      )}
    </form>
  );
}
