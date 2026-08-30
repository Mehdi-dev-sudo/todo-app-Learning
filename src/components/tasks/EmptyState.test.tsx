import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows "No tasks yet" when there are no tasks', () => {
    render(
      <EmptyState filter="all" hasTasks={false} hasQuery={false} onReset={vi.fn()} />
    );

    expect(screen.getByText('No tasks yet')).toBeInTheDocument();
    expect(screen.getByText('Add your first task above to get started.')).toBeInTheDocument();
  });

  it('shows "No matching tasks" with clear button when query has no results', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    render(
      <EmptyState filter="all" hasTasks={true} hasQuery={true} onReset={onReset} />
    );

    expect(screen.getByText('No matching tasks')).toBeInTheDocument();

    const clearButton = screen.getByRole('button', { name: 'Clear search' });
    expect(clearButton).toBeInTheDocument();

    await user.click(clearButton);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('shows "All caught up!" for active filter with no active tasks', () => {
    render(
      <EmptyState filter="active" hasTasks={true} hasQuery={false} onReset={vi.fn()} />
    );

    expect(screen.getByText('All caught up!')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows "Nothing completed yet" for completed filter', () => {
    render(
      <EmptyState filter="completed" hasTasks={true} hasQuery={false} onReset={vi.fn()} />
    );

    expect(screen.getByText('Nothing completed yet')).toBeInTheDocument();
  });
});
