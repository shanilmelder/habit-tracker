import { apiFetch } from '../../api/client';
import type { HabitStatistics, Period, StatisticsSummary } from './types';

export function fetchHabitStatistics(
  habitId: string,
  period: Period,
): Promise<HabitStatistics> {
  return apiFetch<HabitStatistics>(
    `/habits/${habitId}/statistics?period=${period}`,
  );
}

export function fetchStatisticsSummary(period: Period): Promise<StatisticsSummary> {
  return apiFetch<StatisticsSummary>(`/statistics/summary?period=${period}`);
}
