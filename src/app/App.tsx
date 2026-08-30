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
import { ClipboardList, Bot, Trophy } from 'lucide-react';
import { GamificationDashboard } from '@/components/gamification/GamificationDashboard';
import { DailyPlanner } from '@/components/planner/DailyPlanner';
import { VoiceCommands } from '@/components/voice/VoiceCommands';
import { CollaborationPanel } from '@/components/collaboration/CollaborationPanel';
import styles from './App.module.css';

type Tab = 'tasks' | 'planner' | 'achievements';

export default function App() {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<TaskSortBy>('createdAt');
  const [category, setCategory] = useState<TaskCategory>('none');
  const [activeTab, setActiveTab] = useState<Tab>('tasks');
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
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        if (canUndo) undo();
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
        <CollaborationPanel />

        <nav className={styles.tabs} role="tablist" aria-label="Main navigation">
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'tasks' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('tasks')}
            role="tab"
            aria-selected={activeTab === 'tasks'}
          >
            <ClipboardList size={18} /> Tasks
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'planner' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('planner')}
            role="tab"
            aria-selected={activeTab === 'planner'}
          >
            <Bot size={18} /> AI Planner
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'achievements' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('achievements')}
            role="tab"
            aria-selected={activeTab === 'achievements'}
          >
            <Trophy size={18} /> Achievements
          </button>
        </nav>

        {activeTab === 'tasks' && (
          <>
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
          </>
        )}

        {activeTab === 'planner' && (
          <>
            <DailyPlanner />
            <TaskListSection
              filter="active"
              query=""
              onQueryChange={() => {}}
              sortBy="createdAt"
              category="none"
            />
          </>
        )}

        {activeTab === 'achievements' && <GamificationDashboard />}
      </main>

      <VoiceCommands />
      <Footer />
    </div>
  );
}
