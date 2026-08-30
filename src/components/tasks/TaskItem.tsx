import { useState } from 'react';
import type { DragEvent, KeyboardEvent } from 'react';
import { Pencil, Trash2, GripVertical, AlertTriangle } from 'lucide-react';
import type { Task } from '@/types/task';
import { cn } from '@/utils/cn';
import { formatRelativeDate, formatDueDate } from '@/utils/date';
import { PRIORITY_LABELS } from '@/constants/priority';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '@/constants/category';
import { isOverdue, isDueToday } from '@/utils/tasks';
import { TaskItemEdit } from './TaskItemEdit';
import styles from './TaskItem.module.css';

export type DropPosition = 'before' | 'after';

interface TaskItemProps {
  task: Task;
  isDragging: boolean;
  dropPosition: DropPosition | null;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onSave: (id: number, text: string) => void;
  onDragStart: (id: number) => void;
  onDragOver: (id: number, position: DropPosition) => void;
  onDrop: (id: number) => void;
  onDragEnd: () => void;
  onMoveUp: (id: number) => void;
  onMoveDown: (id: number) => void;
}

export function TaskItem({
  task,
  isDragging,
  dropPosition,
  onToggle,
  onDelete,
  onSave,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveUp,
  onMoveDown,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const position: DropPosition =
      event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    onDragOver(task.id, position);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onDrop(task.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!event.altKey) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      onMoveUp(task.id);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      onMoveDown(task.id);
    }
  };

  const taskOverdue = isOverdue(task);
  const taskDueToday = isDueToday(task);

  if (editing) {
    return (
      <TaskItemEdit
        task={task}
        onSave={text => {
          onSave(task.id, text);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div
      className={cn(
        styles.item,
        task.completed && styles.completed,
        isDragging && styles.dragging,
        dropPosition === 'before' && styles.dropBefore,
        dropPosition === 'after' && styles.dropAfter,
        taskOverdue && styles.overdue,
        taskDueToday && !task.completed && styles.dueToday
      )}
      data-task-id={task.id}
      data-priority={task.priority}
      tabIndex={0}
      aria-label={`Task: ${task.text}. ${PRIORITY_LABELS[task.priority]} priority. ${task.category !== 'none' ? `Category: ${CATEGORY_LABELS[task.category]}.` : ''} ${taskOverdue ? 'Overdue.' : ''}`}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={onDragEnd}
    >
      <button
        className={styles.handle}
        draggable
        onDragStart={event => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', String(task.id));
          onDragStart(task.id);
        }}
        title="Drag to reorder (or focus task and use Alt+Arrow keys)"
        aria-hidden="true"
        type="button"
      >
        <GripVertical size={16} />
      </button>

      <label className={styles.checkbox}>
        <input
          type="checkbox"
          className={styles.checkboxInput}
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark \"${task.text}\" as ${task.completed ? 'active' : 'completed'}`}
        />
        <span className={styles.checkboxBox} aria-hidden="true" />
      </label>

      <div className={styles.content}>
        <span className={styles.text}>{task.text}</span>
        <div className={styles.meta}>
          <span className={cn(styles.badge, styles[task.priority])}>
            {PRIORITY_LABELS[task.priority]}
          </span>
          {task.category !== 'none' && (
            <span className={styles.categoryBadge}>
              {CATEGORY_LABELS[task.category]}
            </span>
          )}
          {task.dueDate && (
            <span
              className={cn(
                styles.dueDate,
                taskOverdue && styles.overdueDate,
                taskDueToday && styles.todayDate
              )}
            >
              {taskOverdue && <AlertTriangle size={12} />}
              {formatDueDate(task.dueDate)}
            </span>
          )}
          <span className={styles.date}>{formatRelativeDate(task.createdAt)}</span>
        </div>
        {task.tags.length > 0 && (
          <div className={styles.tags}>
            {task.tags.map(tag => (
              <span key={tag} className={styles.tag}>
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.editBtn}`}
          onClick={() => setEditing(true)}
          aria-label={`Edit task \"${task.text}\"`}
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.deleteBtn}`}
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task \"${task.text}\"`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
