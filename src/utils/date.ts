/**
 * Format an ISO date as a short, human-friendly relative label.
 */
export function formatRelativeDate(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a due date with smart relative labels.
 */
export function formatDueDate(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor(
    (date.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < -1) return `Overdue by ${Math.abs(diffDays)} days`;
  if (diffDays === -1) return 'Overdue by 1 day';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays < 7) return `Due in ${diffDays} days`;

  return `Due ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}
