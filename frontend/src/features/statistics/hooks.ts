import { useCallback } from 'react';
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { statisticsKeys } from './queryKeys';
import { fetchHabitStatistics, fetchStatisticsSummary } from './api';
import type { HabitStatistics, Period, StatisticsSummary } from './types';

export function useHabitStatistics(
  habitId: string,
  period: Period,
): UseQueryResult<HabitStatistics> {
  return useQuery({
    queryKey: statisticsKeys.habit(habitId, period),
    queryFn: () => fetchHabitStatistics(habitId, period),
    enabled: Boolean(habitId),
  });
}

export function useStatisticsSummary(period: Period): UseQueryResult<StatisticsSummary> {
  return useQuery({
    queryKey: statisticsKeys.summary(period),
    queryFn: () => fetchStatisticsSummary(period),
  });
}

/**
 * Returns a stable callback that invalidates all statistics queries.
 * Call in habit-entry mutation onSuccess handlers so dashboard and detail
 * views stay in sync after a completion toggle.
 */
export function useInvalidateStatistics(): () => Promise<void> {
  const queryClient = useQueryClient();
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: statisticsKeys.all }),
    [queryClient],
  );
}
