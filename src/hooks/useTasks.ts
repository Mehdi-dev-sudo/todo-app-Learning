import { useCallback, useRef } from 'react';
import type { Task, TaskCategory, TaskPriority } from '@/types/task';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { moveItem } from '@/utils/array';
import { createId } from '@/utils/id';

const STORAGE_KEY = 'taskmaster_tasks';
const UNDO_KEY = 'taskmaster_undo_stack';
const MAX_UNDO = 50;

export type DropPosition = 'before' | 'after';

export interface UseTasksResult {
  tasks: Task[];
  addTask: (
    text: string,
    priority: TaskPriority,
    options?: { category?: TaskCategory; dueDate?: string | null; tags?: string[] }
  ) => Task;
  toggleTask: (id: number) => void;
  deleteTask: (id: number) => void;
  updateTask: (id: number, patch: Partial<Pick<Task, 'text' | 'priority' | 'category' | 'dueDate' | 'tags'>>) => void;
  clearCompleted: () => void;
  reorderTasks: (movedId: number, targetId: number, position: DropPosition) => void;
  moveTaskByDelta: (id: number, delta: -1 | 1) => void;
  importTasks: (tasks: Task[]) => void;
  undo: () => boolean;
  canUndo: boolean;
}

/**
 * Central task store with localStorage persistence and undo support.
 * All mutations are derived from a single source of truth.
 */
export function useTasks(): UseTasksResult {
  const [tasks, setTasks] = useLocalStorage<Task[]>(STORAGE_KEY, []);
  const [undoStack, setUndoStack] = useLocalStorage<Task[][]>(UNDO_KEY, []);
  const lastPushTime = useRef<number>(0);

  const pushUndo = useCallback(
    (currentTasks: Task[]) => {
      const now = Date.now();
      // Debounce rapid undo pushes (within 300ms)
      if (now - lastPushTime.current < 300) return;
      lastPushTime.current = now;

      setUndoStack(prev => {
        const next = [...prev, currentTasks];
        return next.length > MAX_UNDO ? next.slice(-MAX_UNDO) : next;
      });
    },
    [setUndoStack]
  );

  const addTask = useCallback(
    (
      text: string,
      priority: TaskPriority,
      options?: { category?: TaskCategory; dueDate?: string | null; tags?: string[] }
    ): Task => {
      const task: Task = {
        id: createId(),
        text,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
        dueDate: options?.dueDate ?? null,
        category: options?.category ?? 'none',
        tags: options?.tags ?? [],
      };
      setTasks(previous => {
        pushUndo(previous);
        return [task, ...previous];
      });
      return task;
    },
    [setTasks, pushUndo]
  );

  const toggleTask = useCallback(
    (id: number) => {
      setTasks(previous => {
        pushUndo(previous);
        return previous.map(task =>
          task.id === id ? { ...task, completed: !task.completed } : task
        );
      });
    },
    [setTasks, pushUndo]
  );

  const deleteTask = useCallback(
    (id: number) => {
      setTasks(previous => {
        pushUndo(previous);
        return previous.filter(task => task.id !== id);
      });
    },
    [setTasks, pushUndo]
  );

  const updateTask = useCallback(
    (id: number, patch: Partial<Pick<Task, 'text' | 'priority' | 'category' | 'dueDate' | 'tags'>>) => {
      setTasks(previous => {
        pushUndo(previous);
        return previous.map(task => (task.id === id ? { ...task, ...patch } : task));
      });
    },
    [setTasks, pushUndo]
  );

  const clearCompleted = useCallback(() => {
    setTasks(previous => {
      pushUndo(previous);
      return previous.filter(task => !task.completed);
    });
  }, [setTasks, pushUndo]);

  const reorderTasks = useCallback(
    (movedId: number, targetId: number, position: DropPosition) => {
      setTasks(previous => {
        const fromIndex = previous.findIndex(task => task.id === movedId);
        const targetIndex = previous.findIndex(task => task.id === targetId);
        if (fromIndex === -1 || targetIndex === -1 || fromIndex === targetIndex) {
          return previous;
        }

        pushUndo(previous);

        // Index of the target after the moved item is removed.
        const adjustedTarget =
          targetIndex > fromIndex ? targetIndex - 1 : targetIndex;
        const insertIndex = position === 'before' ? adjustedTarget : adjustedTarget + 1;

        return moveItem(previous, fromIndex, insertIndex);
      });
    },
    [setTasks, pushUndo]
  );

  const moveTaskByDelta = useCallback(
    (id: number, delta: -1 | 1) => {
      setTasks(previous => {
        const fromIndex = previous.findIndex(task => task.id === id);
        const toIndex = fromIndex + delta;
        if (fromIndex === -1 || toIndex < 0 || toIndex >= previous.length) {
          return previous;
        }
        pushUndo(previous);
        return moveItem(previous, fromIndex, toIndex);
      });
    },
    [setTasks, pushUndo]
  );

  const importTasks = useCallback(
    (imported: Task[]) => {
      setTasks(previous => {
        pushUndo(previous);
        return imported;
      });
    },
    [setTasks, pushUndo]
  );

  const undo = useCallback((): boolean => {
    if (undoStack.length === 0) return false;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setTasks(() => previous);
    return true;
  }, [undoStack, setTasks, setUndoStack]);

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
    undo,
    canUndo: undoStack.length > 0,
  };
}
