import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useHabitStatistics, useStatisticsSummary, useInvalidateStatistics } from '../hooks';
import * as api from '../api';
import type { HabitStatistics, StatisticsSummary } from '../types';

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

const mockSummary: StatisticsSummary = {
  period: '7d',
  overallCompletionRate: 0.85,
  totalCompleted: 17,
  totalScheduled: 20,
  habitCount: 3,
  periodStart: '2026-07-22',
  periodEnd: '2026-07-28',
  habits: [mockStats],
};

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: qc }, children);
}

describe('useHabitStatistics', () => {
  beforeEach(() => {
    vi.mocked(api.fetchHabitStatistics).mockResolvedValue(mockStats);
  });

  it('returns habit statistics data', async () => {
    const { result } = renderHook(() => useHabitStatistics('h1', '7d'), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.completionRate).toBe(0.71);
  });

  it('is disabled when habitId is empty', () => {
    const { result } = renderHook(() => useHabitStatistics('', '7d'), {
      wrapper: makeWrapper(),
    });
    expect(result.current.fetchStatus).toBe('idle');
  });
});

describe('useStatisticsSummary', () => {
  beforeEach(() => {
    vi.mocked(api.fetchStatisticsSummary).mockResolvedValue(mockSummary);
  });

  it('returns summary data', async () => {
    const { result } = renderHook(() => useStatisticsSummary('7d'), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.overallCompletionRate).toBe(0.85);
    expect(result.current.data?.habits).toHaveLength(1);
  });
});

describe('useInvalidateStatistics', () => {
  it('returns a function', () => {
    const { result } = renderHook(() => useInvalidateStatistics(), {
      wrapper: makeWrapper(),
    });
    expect(typeof result.current).toBe('function');
  });
});
