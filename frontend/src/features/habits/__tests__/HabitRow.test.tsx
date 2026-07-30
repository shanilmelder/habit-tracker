import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HabitRow } from '../HabitRow';
import * as api from '../api';
import type { HabitEntry, TodayHabit } from '../types';

vi.mock('../api');

const mockEntry: HabitEntry = {
  id: 'entry-1',
  habitId: 'habit-1',
  date: '2026-07-30',
  completedAt: '2026-07-30T08:00:00Z',
  notes: null,
};

const incompleteHabit: TodayHabit = {
  id: 'habit-1',
  name: 'Morning run',
  category: { id: 'cat-1', name: 'Fitness', isSystem: true },
  frequencyType: 'daily',
  completedToday: false,
  todayEntryId: null,
  currentStreak: 3,
  bestStreak: 10,
};

const completedHabit: TodayHabit = {
  ...incompleteHabit,
  completedToday: true,
  todayEntryId: 'entry-1',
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
  vi.mocked(api.completeHabit).mockResolvedValue(mockEntry);
  vi.mocked(api.uncompleteHabit).mockResolvedValue(undefined);
  vi.mocked(api.fetchTodayDashboard).mockResolvedValue({
    date: '2026-07-30',
    habits: [],
  });
});

describe('HabitRow', () => {
  it('renders habit name', () => {
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    expect(screen.getByText('Morning run')).toBeInTheDocument();
  });

  it('renders category label', () => {
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    expect(screen.getByText('Fitness')).toBeInTheDocument();
  });

  it('shows streak badge when streak > 0', () => {
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    expect(screen.getByLabelText(/3 day streak/i)).toBeInTheDocument();
  });

  it('hides streak badge when streak is 0', () => {
    render(<HabitRow habit={{ ...incompleteHabit, currentStreak: 0 }} />, { wrapper });
    expect(screen.queryByLabelText(/streak/i)).not.toBeInTheDocument();
  });

  it('shows toggle button with aria-pressed=false for incomplete habit', () => {
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    const btn = screen.getByRole('button', { name: /mark.*complete/i });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows toggle button with aria-pressed=true for completed habit', () => {
    render(<HabitRow habit={completedHabit} />, { wrapper });
    const btn = screen.getByRole('button', { name: /mark.*incomplete/i });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
  });

  it('calls completeHabit when incomplete habit is toggled', async () => {
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() =>
      expect(api.completeHabit).toHaveBeenCalledWith(
        'habit-1',
        expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      ),
    );
  });

  it('calls uncompleteHabit when completed habit is toggled', async () => {
    render(<HabitRow habit={completedHabit} />, { wrapper });
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() =>
      expect(api.uncompleteHabit).toHaveBeenCalledWith(
        'habit-1',
        expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      ),
    );
  });

  it('disables toggle button while mutation is pending', async () => {
    vi.mocked(api.completeHabit).mockImplementation(() => new Promise<HabitEntry>(() => undefined));
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows error alert on mutation failure', async () => {
    vi.mocked(api.completeHabit).mockRejectedValue(new Error('Network error'));
    render(<HabitRow habit={incompleteHabit} />, { wrapper });
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
  });

  it('hides category label when habit has no category', () => {
    render(<HabitRow habit={{ ...incompleteHabit, category: null }} />, { wrapper });
    expect(screen.queryByText('Fitness')).not.toBeInTheDocument();
  });
});
