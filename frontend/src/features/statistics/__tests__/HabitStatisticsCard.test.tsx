import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HabitStatisticsCard } from '../HabitStatisticsCard';
import * as api from '../api';
import type { HabitStatistics } from '../types';

vi.mock('../api');

const mockStats: HabitStatistics = {
  habitId: 'h1',
  habitName: 'Morning run',
  period: '7d',
  completionRate: 0.71,
  completedCount: 5,
  scheduledCount: 7,
  periodStart: '2026-07-22',
  periodEnd: '2026-07-28',
};

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.mocked(api.fetchHabitStatistics).mockResolvedValue(mockStats);
});

describe('HabitStatisticsCard', () => {
  it('renders the habit name', async () => {
    render(<HabitStatisticsCard habitId="h1" />, { wrapper });
    await waitFor(() => expect(screen.getByText('Morning run')).toBeInTheDocument());
  });

  it('renders the completion rate as percentage', async () => {
    render(<HabitStatisticsCard habitId="h1" />, { wrapper });
    await waitFor(() =>
      expect(screen.getByRole('img', { name: /completion rate: 71%/i })).toBeInTheDocument(),
    );
  });

  it('renders completed and scheduled counts', async () => {
    render(<HabitStatisticsCard habitId="h1" />, { wrapper });
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('7')).toBeInTheDocument();
    });
  });

  it('renders the period date range', async () => {
    render(<HabitStatisticsCard habitId="h1" />, { wrapper });
    await waitFor(() =>
      expect(screen.getByText('2026-07-22 – 2026-07-28')).toBeInTheDocument(),
    );
  });

  it('fetches for the selected period when changed', async () => {
    render(<HabitStatisticsCard habitId="h1" />, { wrapper });
    await waitFor(() => screen.getByText('Morning run'));

    await userEvent.click(screen.getByRole('radio', { name: /all time/i }));

    await waitFor(() =>
      expect(api.fetchHabitStatistics).toHaveBeenCalledWith('h1', 'all'),
    );
  });

  it('shows error state on API failure', async () => {
    vi.mocked(api.fetchHabitStatistics).mockRejectedValue(new Error('Not found'));
    render(<HabitStatisticsCard habitId="bad-id" />, { wrapper });
    await waitFor(() =>
      expect(screen.getByRole('alert')).toBeInTheDocument(),
    );
  });
});
