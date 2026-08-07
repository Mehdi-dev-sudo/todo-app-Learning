import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { ConfirmOptions } from '@/context/ConfirmContext';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  options: ConfirmOptions;
  onClose: (result: boolean) => void;
}

export function ConfirmDialog({ options, onClose }: ConfirmDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      onKeyDown={handleKeyDown}
      onClick={() => onClose(false)}
      role="presentation"
    >
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onClick={event => event.stopPropagation()}
      >
        <h2 className={styles.title} id="confirm-title">
          {options.title}
        </h2>
        <p className={styles.message} id="confirm-message">
          {options.message}
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancel}
            onClick={() => onClose(false)}
            autoFocus
          >
            {options.cancelLabel ?? 'Cancel'}
          </button>
          <button
            ref={confirmRef}
            type="button"
            className={`${styles.confirm} ${options.danger ? styles.danger : ''}`}
            onClick={() => onClose(true)}
          >
            {options.confirmLabel ?? 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
