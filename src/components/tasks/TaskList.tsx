import { useCallback, useState } from 'react';
import type { Task } from '@/types/task';
import { useTasksContext } from '@/context/TasksContext';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import { TaskItem } from './TaskItem';
import type { DropPosition } from './TaskItem';
import styles from './TaskList.module.css';

interface TaskListProps {
  tasks: Task[];
}

interface DropState {
  id: number;
  position: DropPosition;
}

export function TaskList({ tasks }: TaskListProps) {
  const { toggleTask, deleteTask, updateTask, reorderTasks, moveTaskByDelta } =
    useTasksContext();
  const confirm = useConfirm();
  const { showToast } = useToast();

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dropState, setDropState] = useState<DropState | null>(null);

  const handleDelete = useCallback(
    async (id: number) => {
      const task = tasks.find(item => item.id === id);
      if (!task) return;

      const confirmed = await confirm({
        title: 'Delete task?',
        message: `"${task.text}" will be permanently deleted.`,
        confirmLabel: 'Delete',
        danger: true,
      });

      if (confirmed) {
        deleteTask(id);
        showToast('Task deleted.');
      }
    },
    [tasks, confirm, deleteTask, showToast]
  );

  const handleSave = useCallback(
    (id: number, text: string) => {
      const task = tasks.find(item => item.id === id);
      if (!task) return;
      updateTask(id, { text, priority: task.priority });
      showToast('Task updated.');
    },
    [tasks, updateTask, showToast]
  );

  const handleDragOver = useCallback((id: number, position: DropPosition) => {
    setDropState({ id, position });
  }, []);

  const handleDrop = useCallback(
    (targetId: number) => {
      if (draggingId !== null && draggingId !== targetId && dropState) {
        reorderTasks(draggingId, targetId, dropState.position);
      }
      setDraggingId(null);
      setDropState(null);
    },
    [draggingId, dropState, reorderTasks]
  );

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
    setDropState(null);
  }, []);

  return (
    <ul className={styles.list}>
      {tasks.map(task => (
        <li key={task.id}>
          <TaskItem
            task={task}
            isDragging={draggingId === task.id}
            dropPosition={
              dropState?.id === task.id ? dropState.position : null
            }
            onToggle={toggleTask}
            onDelete={handleDelete}
            onSave={handleSave}
            onDragStart={setDraggingId}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            onMoveUp={id => moveTaskByDelta(id, -1)}
            onMoveDown={id => moveTaskByDelta(id, 1)}
          />
        </li>
      ))}
    </ul>
  );
}
