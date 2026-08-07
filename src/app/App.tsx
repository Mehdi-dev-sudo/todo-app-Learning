import { useCallback, useState } from 'react';
import type { TaskFilter } from '@/types/task';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StatsSection } from '@/components/stats/StatsSection';
import { TaskEntrySection } from '@/components/task-input/TaskEntrySection';
import { TaskListSection } from '@/components/tasks/TaskListSection';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import styles from './App.module.css';

export default function App() {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 150);

  const handleQueryChange = useCallback((next: string) => {
    setQuery(next);
  }, []);

  const handleFilterChange = useCallback((next: TaskFilter) => {
    setFilter(next);
  }, []);

  return (
    <div className={styles.app}>
      <ThemeToggle />
      <Header />
      <main id="main" className={styles.main}>
        <StatsSection />
        <TaskEntrySection
          filter={filter}
          onFilterChange={handleFilterChange}
          query={query}
          onQueryChange={handleQueryChange}
        />
        <TaskListSection
          filter={filter}
          query={debouncedQuery}
          onQueryChange={handleQueryChange}
        />
      </main>
      <Footer />
    </div>
  );
}
