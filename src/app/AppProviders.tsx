import type { ReactNode } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { ConfirmProvider } from '@/context/ConfirmContext';
import { TasksProvider } from '@/context/TasksContext';

/**
 * Compose all application providers in dependency order.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ConfirmProvider>
          <TasksProvider>{children}</TasksProvider>
        </ConfirmProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
