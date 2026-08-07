import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Task } from '@/types/task';
import { IconButton } from '@/components/common/IconButton';
import styles from './TaskItemEdit.module.css';

interface TaskItemEditProps {
  task: Task;
  onSave: (text: string) => void;
  onCancel: () => void;
}

export function TaskItemEdit({ task, onSave, onCancel }: TaskItemEditProps) {
  const [text, setText] = useState(task.text);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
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
      <div className={styles.actions}>
        <IconButton variant="save" label="Save changes" type="submit">
          💾
        </IconButton>
        <IconButton variant="cancel" label="Cancel editing" onClick={onCancel}>
          ✕
        </IconButton>
      </div>
    </form>
  );
}
