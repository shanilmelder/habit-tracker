import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TodayDashboard } from '../TodayDashboard';
import * as api from '../api';
import type { TodayDashboard as TodayDashboardData } from '../types';

vi.mock('../api');

const mockDashboard: TodayDashboardData = {
  date: '2026-07-30',
  habits: [
    {
      id: 'h1',
      name: 'Morning run',
      category: { id: 'cat-1', name: 'Fitness', isSystem: true },
      frequencyType: 'daily',
      completedToday: false,
      todayEntryId: null,
      currentStreak: 5,
      bestStreak: 14,
    },
    {
      id: 'h2',
      name: 'Read 30 min',
      category: null,
      frequencyType: 'daily',
      completedToday: true,
      todayEntryId: 'entry-2',
      currentStreak: 2,
      bestStreak: 7,
    },
  ],
};

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.mocked(api.fetchTodayDashboard).mockResolvedValue(mockDashboard);
  vi.mocked(api.completeHabit).mockResolvedValue({
    id: 'entry-new',
    habitId: 'h1',
    date: '2026-07-30',
    completedAt: '2026-07-30T10:00:00Z',
    notes: null,
  });
  vi.mocked(api.uncompleteHabit).mockResolvedValue(undefined);
});

describe('TodayDashboard', () => {
  it('renders all habit names after loading', async () => {
    render(<TodayDashboard />, { wrapper });
    await waitFor(() => {
      expect(screen.getByText('Morning run')).toBeInTheDocument();
      expect(screen.getByText('Read 30 min')).toBeInTheDocument();
    });
  });

  it('shows progress badge with correct counts', async () => {
    render(<TodayDashboard />, { wrapper });
    await waitFor(() =>
      expect(screen.getByLabelText('1 of 2 completed')).toBeInTheDocument(),
    );
  });

  it('shows error alert on API failure', async () => {
    vi.mocked(api.fetchTodayDashboard).mockRejectedValue(new Error('Server error'));
    render(<TodayDashboard />, { wrapper });
    await waitFor(() =>
      expect(screen.getByRole('alert')).toBeInTheDocument(),
    );
  });

  it('shows empty state when no habits are scheduled', async () => {
    vi.mocked(api.fetchTodayDashboard).mockResolvedValue({ date: '2026-07-30', habits: [] });
    render(<TodayDashboard />, { wrapper });
    await waitFor(() =>
      expect(screen.getByText(/no habits scheduled/i)).toBeInTheDocument(),
    );
  });

  it('renders skeleton rows while loading', () => {
    vi.mocked(api.fetchTodayDashboard).mockImplementation(() => new Promise(() => undefined));
    render(<TodayDashboard />, { wrapper });
    expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
  });
});
