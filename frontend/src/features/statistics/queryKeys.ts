import type { Period } from './types';

export const statisticsKeys = {
  all: ['statistics'] as const,
  summaries: () => ['statistics', 'summary'] as const,
  summary: (period: Period) => ['statistics', 'summary', period] as const,
  habits: () => ['statistics', 'habit'] as const,
  habit: (habitId: string, period: Period) =>
    ['statistics', 'habit', habitId, period] as const,
};
