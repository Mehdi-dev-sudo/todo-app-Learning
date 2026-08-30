import { describe, it, expect } from 'vitest';
import { formatRelativeDate, formatDueDate } from './date';

describe('formatRelativeDate', () => {
  it('returns "Today" for current date', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatRelativeDate('2026-08-30T08:00:00.000Z', now)).toBe('Today');
  });

  it('returns "Yesterday"', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatRelativeDate('2026-08-29T08:00:00.000Z', now)).toBe('Yesterday');
  });

  it('returns days ago for recent dates', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatRelativeDate('2026-08-27T08:00:00.000Z', now)).toBe('3 days ago');
  });

  it('returns formatted date for older dates', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    const result = formatRelativeDate('2026-07-15T08:00:00.000Z', now);
    expect(result).toContain('Jul');
    expect(result).toContain('15');
  });

  it('returns empty string for invalid date', () => {
    expect(formatRelativeDate('not-a-date')).toBe('');
  });
});

describe('formatDueDate', () => {
  it('returns "Due today" for today', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatDueDate('2026-08-30T18:00:00.000Z', now)).toBe('Due today');
  });

  it('returns "Due tomorrow"', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatDueDate('2026-08-31T12:00:00.000Z', now)).toBe('Due tomorrow');
  });

  it('returns "Due in X days"', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatDueDate('2026-09-02T12:00:00.000Z', now)).toBe('Due in 3 days');
  });

  it('returns overdue message for past due', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatDueDate('2026-08-28T12:00:00.000Z', now)).toBe('Overdue by 2 days');
  });

  it('returns overdue by 1 day', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    expect(formatDueDate('2026-08-29T12:00:00.000Z', now)).toBe('Overdue by 1 day');
  });

  it('returns formatted date for far future', () => {
    const now = new Date('2026-08-30T12:00:00.000Z');
    const result = formatDueDate('2026-12-25T12:00:00.000Z', now);
    expect(result).toContain('Due');
    expect(result).toContain('Dec');
  });

  it('returns empty string for invalid date', () => {
    expect(formatDueDate('invalid')).toBe('');
  });
});
