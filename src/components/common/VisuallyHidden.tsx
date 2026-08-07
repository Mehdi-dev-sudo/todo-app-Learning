import type { HTMLAttributes } from 'react';

/**
 * Visually hidden but available to assistive technologies.
 */
export function VisuallyHidden(props: HTMLAttributes<HTMLSpanElement>) {
  return <span className="visually-hidden" {...props} />;
}
