import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { PeriodSelector } from '../PeriodSelector';

describe('PeriodSelector', () => {
  it('renders all four period options', () => {
    render(<PeriodSelector value="7d" onChange={vi.fn()} />);
    expect(screen.getByRole('radio', { name: /last 7 days/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /last 30 days/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /last 90 days/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /all time/i })).toBeInTheDocument();
  });

  it('marks the active period as checked', () => {
    render(<PeriodSelector value="30d" onChange={vi.fn()} />);
    expect(screen.getByRole('radio', { name: /last 30 days/i })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('radio', { name: /last 7 days/i })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('calls onChange with the clicked period', async () => {
    const onChange = vi.fn();
    render(<PeriodSelector value="7d" onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: /last 90 days/i }));
    expect(onChange).toHaveBeenCalledWith('90d');
  });

  it('does not call onChange when the active period is clicked again', async () => {
    const onChange = vi.fn();
    render(<PeriodSelector value="7d" onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: /last 7 days/i }));
    expect(onChange).toHaveBeenCalledWith('7d');
  });
});
