import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useTasks } from '@/hooks/useTasks';
import type { UseTasksResult } from '@/hooks/useTasks';

const TasksContext = createContext<UseTasksResult | undefined>(undefined);

export function TasksProvider({ children }: { children: ReactNode }) {
  const tasks = useTasks();
  const value = useMemo(() => tasks, [tasks]);

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasksContext(): UseTasksResult {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasksContext must be used within a TasksProvider');
  }
  return context;
}
