import { describe, it, expect } from 'vitest';
import { parseTasksJson } from './import';

describe('parseTasksJson', () => {
  it('parses valid task list', () => {
    const json = JSON.stringify([
      {
        id: 1,
        text: 'Test task',
        completed: false,
        priority: 'medium',
        createdAt: '2026-08-30T00:00:00.000Z',
      },
    ]);
    const tasks = parseTasksJson(json);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].text).toBe('Test task');
  });

  it('normalizes optional fields for backward compatibility', () => {
    const json = JSON.stringify([
      {
        id: 1,
        text: 'Old format task',
        completed: false,
        priority: 'low',
        createdAt: '2026-08-30T00:00:00.000Z',
      },
    ]);
    const tasks = parseTasksJson(json);
    expect(tasks[0].dueDate).toBeNull();
    expect(tasks[0].category).toBe('none');
    expect(tasks[0].tags).toEqual([]);
  });

  it('imports tasks with all new fields', () => {
    const json = JSON.stringify([
      {
        id: 1,
        text: 'Modern task',
        completed: true,
        priority: 'high',
        createdAt: '2026-08-30T00:00:00.000Z',
        dueDate: '2026-09-01T00:00:00.000Z',
        category: 'work',
        tags: ['urgent', 'deadline'],
      },
    ]);
    const tasks = parseTasksJson(json);
    expect(tasks[0].dueDate).toBe('2026-09-01T00:00:00.000Z');
    expect(tasks[0].category).toBe('work');
    expect(tasks[0].tags).toEqual(['urgent', 'deadline']);
  });

  it('drops invalid entries', () => {
    const json = JSON.stringify([
      { id: 1, text: 'Valid', completed: false, priority: 'high', createdAt: '2026-08-30T00:00:00.000Z' },
      { id: 'not-a-number', text: 'Invalid' },
      { invalid: true },
    ]);
    const tasks = parseTasksJson(json);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].text).toBe('Valid');
  });

  it('throws for non-array input', () => {
    expect(() => parseTasksJson('{"not": "array"}')).toThrow();
  });

  it('throws for invalid JSON', () => {
    expect(() => parseTasksJson('not json')).toThrow();
  });

  it('returns empty array for empty array input', () => {
    expect(parseTasksJson('[]')).toEqual([]);
  });

  it('drops tasks with invalid priority', () => {
    const json = JSON.stringify([
      { id: 1, text: 'Test', completed: false, priority: 'invalid', createdAt: '2026-08-30T00:00:00.000Z' },
    ]);
    expect(parseTasksJson(json)).toHaveLength(0);
  });

  it('drops tasks with missing required fields', () => {
    const json = JSON.stringify([
      { id: 1, text: 'Test' }, // missing completed, priority, createdAt
    ]);
    expect(parseTasksJson(json)).toHaveLength(0);
  });
});
