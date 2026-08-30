import { describe, it, expect } from 'vitest';
import { moveItem } from './array';

describe('moveItem', () => {
  it('moves item from one index to another', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(moveItem(arr, 0, 2)).toEqual([2, 3, 1, 4, 5]);
  });

  it('moves item to the end', () => {
    const arr = [1, 2, 3];
    expect(moveItem(arr, 0, 2)).toEqual([2, 3, 1]);
  });

  it('moves item to the beginning', () => {
    const arr = [1, 2, 3];
    expect(moveItem(arr, 2, 0)).toEqual([3, 1, 2]);
  });

  it('does not mutate the original array', () => {
    const arr = [1, 2, 3];
    moveItem(arr, 0, 1);
    expect(arr).toEqual([1, 2, 3]);
  });

  it('returns same array for same index', () => {
    const arr = [1, 2, 3];
    const result = moveItem(arr, 1, 1);
    expect(result).toEqual([1, 2, 3]);
  });

  it('handles out of bounds gracefully', () => {
    const arr = [1, 2, 3];
    expect(moveItem(arr, -1, 2)).toEqual([1, 2, 3]);
    expect(moveItem(arr, 0, 5)).toEqual([1, 2, 3]);
  });

  it('works with objects', () => {
    const arr = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const result = moveItem(arr, 2, 0);
    expect(result[0].id).toBe(3);
    expect(result[1].id).toBe(1);
    expect(result[2].id).toBe(2);
  });
});
