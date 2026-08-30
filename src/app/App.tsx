import { useCallback, useEffect, useState } from 'react';
import type { TaskCategory, TaskFilter, TaskSortBy } from '@/types/task';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTasksContext } from '@/context/TasksContext';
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
  const [sortBy, setSortBy] = useState<TaskSortBy>('createdAt');
  const [category, setCategory] = useState<TaskCategory>('none');
  const debouncedQuery = useDebouncedValue(query, 150);
  const { undo, canUndo } = useTasksContext();

  const handleQueryChange = useCallback((next: string) => {
    setQuery(next);
  }, []);

  const handleFilterChange = useCallback((next: TaskFilter) => {
    setFilter(next);
  }, []);

  const handleSortChange = useCallback((next: TaskSortBy) => {
    setSortBy(next);
  }, []);

  const handleCategoryChange = useCallback((next: TaskCategory) => {
    setCategory(next);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      // Ctrl/Cmd+Z for undo
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        if (canUndo) {
          undo();
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [canUndo, undo]);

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
          sortBy={sortBy}
          onSortChange={handleSortChange}
          category={category}
          onCategoryChange={handleCategoryChange}
        />
        <TaskListSection
          filter={filter}
          query={debouncedQuery}
          onQueryChange={handleQueryChange}
          sortBy={sortBy}
          category={category}
        />
      </main>
      <Footer />
    </div>
  );
}
