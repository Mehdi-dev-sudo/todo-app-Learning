import type { ToastItem } from '@/context/ToastContext';
import { cn } from '@/utils/cn';
import styles from './ToastViewport.module.css';

interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  return (
    <div className={styles.viewport} role="status" aria-live="polite">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={cn(styles.toast, styles[toast.type])}
          role="alert"
        >
          <span className={styles.message}>{toast.message}</span>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
