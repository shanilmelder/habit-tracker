import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatisticsSummaryCard } from '../StatisticsSummaryCard';
import * as api from '../api';
import type { StatisticsSummary } from '../types';

vi.mock('../api');

const mockSummary: StatisticsSummary = {
  period: '7d',
  overallCompletionRate: 0.85,
  totalCompleted: 17,
  totalScheduled: 20,
  habitCount: 3,
  periodStart: '2026-07-22',
  periodEnd: '2026-07-28',
  habits: [
    {
      habitId: 'h1',
      habitName: 'Morning run',
      period: '7d',
      completionRate: 1.0,
      completedCount: 7,
      scheduledCount: 7,
      periodStart: '2026-07-22',
      periodEnd: '2026-07-28',
    },
    {
      habitId: 'h2',
      habitName: 'Read 30 min',
      period: '7d',
      completionRate: 0.57,
      completedCount: 4,
      scheduledCount: 7,
      periodStart: '2026-07-22',
      periodEnd: '2026-07-28',
    },
    {
      habitId: 'h3',
      habitName: 'Meditate',
      period: '7d',
      completionRate: 0.29,
      completedCount: 2,
      scheduledCount: 7,
      periodStart: '2026-07-22',
      periodEnd: '2026-07-28',
    },
  ],
};

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.mocked(api.fetchStatisticsSummary).mockResolvedValue(mockSummary);
});

describe('StatisticsSummaryCard', () => {
  it('renders the overall completion rate', async () => {
    render(<StatisticsSummaryCard />, { wrapper });
    await waitFor(() => expect(screen.getByText('85%')).toBeInTheDocument());
  });

  it('renders aggregate stats', async () => {
    render(<StatisticsSummaryCard />, { wrapper });
    await waitFor(() => {
      expect(screen.getByText('17')).toBeInTheDocument();
      expect(screen.getByText('20')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });
  });

  it('renders per-habit breakdown', async () => {
    render(<StatisticsSummaryCard />, { wrapper });
    await waitFor(() => {
      expect(screen.getByText('Morning run')).toBeInTheDocument();
      expect(screen.getByText('Read 30 min')).toBeInTheDocument();
      expect(screen.getByText('Meditate')).toBeInTheDocument();
    });
  });

  it('refetches when period changes', async () => {
    const summary30d: StatisticsSummary = { ...mockSummary, period: '30d' };
    vi.mocked(api.fetchStatisticsSummary)
      .mockResolvedValueOnce(mockSummary)
      .mockResolvedValueOnce(summary30d);

    render(<StatisticsSummaryCard />, { wrapper });
    await waitFor(() => screen.getByText('85%'));

    await userEvent.click(screen.getByRole('radio', { name: /last 30 days/i }));

    await waitFor(() =>
      expect(api.fetchStatisticsSummary).toHaveBeenCalledWith('30d'),
    );
  });

  it('shows empty state when no habits', async () => {
    vi.mocked(api.fetchStatisticsSummary).mockResolvedValue({
      ...mockSummary,
      habitCount: 0,
      habits: [],
    });
    render(<StatisticsSummaryCard />, { wrapper });
    await waitFor(() =>
      expect(screen.getByText(/no active habits/i)).toBeInTheDocument(),
    );
  });

  it('shows error state on API failure', async () => {
    vi.mocked(api.fetchStatisticsSummary).mockRejectedValue(new Error('Network error'));
    render(<StatisticsSummaryCard />, { wrapper });
    await waitFor(() =>
      expect(screen.getByRole('alert')).toBeInTheDocument(),
    );
  });
});
