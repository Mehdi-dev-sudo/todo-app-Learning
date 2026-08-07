import { useCallback } from 'react';
import type { Task, TaskPriority } from '@/types/task';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { moveItem } from '@/utils/array';
import { createId } from '@/utils/id';

const STORAGE_KEY = 'taskmaster_tasks';

export type DropPosition = 'before' | 'after';

export interface UseTasksResult {
  tasks: Task[];
  addTask: (text: string, priority: TaskPriority) => Task;
  toggleTask: (id: number) => void;
  deleteTask: (id: number) => void;
  updateTask: (id: number, patch: Pick<Task, 'text' | 'priority'>) => void;
  clearCompleted: () => void;
  reorderTasks: (movedId: number, targetId: number, position: DropPosition) => void;
  moveTaskByDelta: (id: number, delta: -1 | 1) => void;
  importTasks: (tasks: Task[]) => void;
}

/**
 * Central task store with localStorage persistence.
 * All mutations are derived from a single source of truth.
 */
export function useTasks(): UseTasksResult {
  const [tasks, setTasks] = useLocalStorage<Task[]>(STORAGE_KEY, []);

  const addTask = useCallback(
    (text: string, priority: TaskPriority): Task => {
      const task: Task = {
        id: createId(),
        text,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks(previous => [task, ...previous]);
      return task;
    },
    [setTasks]
  );

  const toggleTask = useCallback(
    (id: number) => {
      setTasks(previous =>
        previous.map(task =>
          task.id === id ? { ...task, completed: !task.completed } : task
        )
      );
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    (id: number) => {
      setTasks(previous => previous.filter(task => task.id !== id));
    },
    [setTasks]
  );

  const updateTask = useCallback(
    (id: number, patch: Pick<Task, 'text' | 'priority'>) => {
      setTasks(previous =>
        previous.map(task => (task.id === id ? { ...task, ...patch } : task))
      );
    },
    [setTasks]
  );

  const clearCompleted = useCallback(() => {
    setTasks(previous => previous.filter(task => !task.completed));
  }, [setTasks]);

  const reorderTasks = useCallback(
    (movedId: number, targetId: number, position: DropPosition) => {
      setTasks(previous => {
        const fromIndex = previous.findIndex(task => task.id === movedId);
        const targetIndex = previous.findIndex(task => task.id === targetId);
        if (fromIndex === -1 || targetIndex === -1 || fromIndex === targetIndex) {
          return previous;
        }

        // Index of the target after the moved item is removed.
        const adjustedTarget =
          targetIndex > fromIndex ? targetIndex - 1 : targetIndex;
        const insertIndex = position === 'before' ? adjustedTarget : adjustedTarget + 1;

        return moveItem(previous, fromIndex, insertIndex);
      });
    },
    [setTasks]
  );

  const moveTaskByDelta = useCallback(
    (id: number, delta: -1 | 1) => {
      setTasks(previous => {
        const fromIndex = previous.findIndex(task => task.id === id);
        const toIndex = fromIndex + delta;
        if (fromIndex === -1 || toIndex < 0 || toIndex >= previous.length) {
          return previous;
        }
        return moveItem(previous, fromIndex, toIndex);
      });
    },
    [setTasks]
  );

  const importTasks = useCallback(
    (imported: Task[]) => {
      setTasks(imported);
    },
    [setTasks]
  );

  return {
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    updateTask,
    clearCompleted,
    reorderTasks,
    moveTaskByDelta,
    importTasks,
  };
}
