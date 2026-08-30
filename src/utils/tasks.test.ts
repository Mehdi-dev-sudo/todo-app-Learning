import { describe, it, expect } from 'vitest';
import { computeStats, filterTasks, sortTasks, isOverdue, isDueToday } from './tasks';
import type { Task } from '@/types/task';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    text: 'Test task',
    completed: false,
    priority: 'medium',
    createdAt: '2026-08-30T12:00:00.000Z',
    dueDate: null,
    category: 'none',
    tags: [],
    ...overrides,
  };
}

describe('computeStats', () => {
  it('returns zeros for empty list', () => {
    const stats = computeStats([]);
    expect(stats.total).toBe(0);
    expect(stats.active).toBe(0);
    expect(stats.completed).toBe(0);
    expect(stats.progress).toBe(0);
  });

  it('counts total and completed tasks', () => {
    const tasks = [
      makeTask({ id: 1, completed: false }),
      makeTask({ id: 2, completed: true }),
      makeTask({ id: 3, completed: false }),
    ];
    const stats = computeStats(tasks);
    expect(stats.total).toBe(3);
    expect(stats.active).toBe(2);
    expect(stats.completed).toBe(1);
    expect(stats.progress).toBe(33);
  });

  it('returns 100% progress when all completed', () => {
    const tasks = [
      makeTask({ completed: true }),
      makeTask({ id: 2, completed: true }),
    ];
    const stats = computeStats(tasks);
    expect(stats.progress).toBe(100);
  });

  it('counts overdue tasks', () => {
    const tasks = [
      makeTask({ id: 1, completed: false, dueDate: '2020-01-01T00:00:00.000Z' }),
      makeTask({ id: 2, completed: true, dueDate: '2020-01-01T00:00:00.000Z' }), // completed, not overdue
      makeTask({ id: 3, completed: false, dueDate: '2099-01-01T00:00:00.000Z' }), // future
    ];
    const stats = computeStats(tasks);
    expect(stats.overdue).toBe(1);
  });

  it('counts tasks by category', () => {
    const tasks = [
      makeTask({ id: 1, category: 'work' }),
      makeTask({ id: 2, category: 'work' }),
      makeTask({ id: 3, category: 'health' }),
    ];
    const stats = computeStats(tasks);
    expect(stats.byCategory.work).toBe(2);
    expect(stats.byCategory.health).toBe(1);
    expect(stats.byCategory.personal).toBe(0);
  });

  it('counts tasks by priority', () => {
    const tasks = [
      makeTask({ id: 1, priority: 'high' }),
      makeTask({ id: 2, priority: 'low' }),
      makeTask({ id: 3, priority: 'medium' }),
    ];
    const stats = computeStats(tasks);
    expect(stats.byPriority.high).toBe(1);
    expect(stats.byPriority.low).toBe(1);
    expect(stats.byPriority.medium).toBe(1);
  });
});

describe('filterTasks', () => {
  const tasks = [
    makeTask({ id: 1, text: 'Buy groceries', completed: false, category: 'errands' }),
    makeTask({ id: 2, text: 'Write report', completed: true, category: 'work' }),
    makeTask({ id: 3, text: 'Go running', completed: false, category: 'health', tags: ['fitness'] }),
  ];

  it('returns all tasks for "all" filter', () => {
    expect(filterTasks(tasks, 'all', '')).toHaveLength(3);
  });

  it('filters active tasks', () => {
    const result = filterTasks(tasks, 'active', '');
    expect(result).toHaveLength(2);
    expect(result.every(t => !t.completed)).toBe(true);
  });

  it('filters completed tasks', () => {
    const result = filterTasks(tasks, 'completed', '');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('filters by text query', () => {
    const result = filterTasks(tasks, 'all', 'groceries');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('filters by tag', () => {
    const result = filterTasks(tasks, 'all', 'fitness');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it('filters by category', () => {
    const result = filterTasks(tasks, 'all', '', 'work');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('is case-insensitive', () => {
    const result = filterTasks(tasks, 'all', 'REPORT');
    expect(result).toHaveLength(1);
  });

  it('combines filter and query', () => {
    const result = filterTasks(tasks, 'active', 'running');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });
});

describe('sortTasks', () => {
  it('sorts by priority (high first)', () => {
    const tasks = [
      makeTask({ id: 1, priority: 'low' }),
      makeTask({ id: 2, priority: 'high' }),
      makeTask({ id: 3, priority: 'medium' }),
    ];
    const sorted = sortTasks(tasks, 'priority');
    expect(sorted.map(t => t.priority)).toEqual(['high', 'medium', 'low']);
  });

  it('sorts by due date (earliest first)', () => {
    const tasks = [
      makeTask({ id: 1, dueDate: '2026-09-15T00:00:00.000Z' }),
      makeTask({ id: 2, dueDate: '2026-09-01T00:00:00.000Z' }),
      makeTask({ id: 3, dueDate: null }),
    ];
    const sorted = sortTasks(tasks, 'dueDate');
    expect(sorted[0].id).toBe(2);
    expect(sorted[1].id).toBe(1);
    expect(sorted[2].id).toBe(3); // no due date goes last
  });

  it('sorts by creation date (newest first)', () => {
    const tasks = [
      makeTask({ id: 1, createdAt: '2026-08-01T00:00:00.000Z' }),
      makeTask({ id: 2, createdAt: '2026-08-30T00:00:00.000Z' }),
    ];
    const sorted = sortTasks(tasks, 'createdAt');
    expect(sorted[0].id).toBe(2);
  });

  it('can reverse sort order', () => {
    const tasks = [
      makeTask({ id: 1, priority: 'low' }),
      makeTask({ id: 2, priority: 'high' }),
    ];
    const sorted = sortTasks(tasks, 'priority', true);
    expect(sorted[0].priority).toBe('low');
  });
});

describe('isOverdue', () => {
  it('returns true for past due date and incomplete task', () => {
    expect(isOverdue(makeTask({ dueDate: '2020-01-01T00:00:00.000Z', completed: false }))).toBe(true);
  });

  it('returns false for completed task even if past due', () => {
    expect(isOverdue(makeTask({ dueDate: '2020-01-01T00:00:00.000Z', completed: true }))).toBe(false);
  });

  it('returns false for future due date', () => {
    expect(isOverdue(makeTask({ dueDate: '2099-01-01T00:00:00.000Z' }))).toBe(false);
  });

  it('returns false for no due date', () => {
    expect(isOverdue(makeTask({ dueDate: null }))).toBe(false);
  });
});

describe('isDueToday', () => {
  it('returns true for task due today', () => {
    const today = new Date().toISOString().split('T')[0];
    expect(isDueToday(makeTask({ dueDate: `${today}T12:00:00.000Z` }))).toBe(true);
  });

  it('returns false for task due tomorrow', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    expect(isDueToday(makeTask({ dueDate: `${dateStr}T12:00:00.000Z` }))).toBe(false);
  });

  it('returns false for no due date', () => {
    expect(isDueToday(makeTask({ dueDate: null }))).toBe(false);
  });
});
