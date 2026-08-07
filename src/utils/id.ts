let counter = 0;

/**
 * Generate a unique, monotonically increasing numeric id.
 * Combines the current timestamp with a session counter so ids stay
 * unique even when tasks are created within the same millisecond.
 */
export function createId(): number {
  counter += 1;
  return Date.now() * 1000 + counter;
}
