import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import styles from './IconButton.module.css';

type IconButtonVariant = 'default' | 'edit' | 'delete' | 'save' | 'cancel';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: IconButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASS: Record<IconButtonVariant, string> = {
  default: styles.default,
  edit: styles.edit,
  delete: styles.delete,
  save: styles.save,
  cancel: styles.cancel,
};

/**
 * Square icon-only button with an accessible name.
 */
export function IconButton({
  label,
  variant = 'default',
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={cn(styles.button, VARIANT_CLASS[variant], className)}
      aria-label={label}
      {...rest}
    >
      {children}
    </button>
  );
}
