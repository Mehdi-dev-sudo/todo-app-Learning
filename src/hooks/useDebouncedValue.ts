import { useEffect, useState } from 'react';

/**
 * Return a value that only updates after the source has been quiet
 * for `delay` ms. Useful for debouncing search inputs.
 */
export function useDebouncedValue<T>(value: T, delay = 150): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
