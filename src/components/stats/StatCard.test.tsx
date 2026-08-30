import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('renders label and value', () => {
    render(
      <StatCard label="Total Tasks" value={42} icon="📊" tone="primary" />
    );

    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders with testId', () => {
    render(
      <StatCard label="Active" value={5} icon="🔄" tone="warning" testId="stat-active" />
    );

    expect(screen.getByTestId('stat-active')).toHaveTextContent('5');
  });

  it('renders string value', () => {
    render(
      <StatCard label="Progress" value="75%" icon="📈" tone="violet" />
    );

    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('applies correct tone class (CSS module hashed)', () => {
    const { container } = render(
      <StatCard label="Test" value={0} icon="✅" tone="success" />
    );

    const card = container.firstElementChild as HTMLElement;
    expect(card.className).toContain('success');
  });
});
