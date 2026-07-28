export type Period = '7d' | '30d' | '90d' | 'all';

export interface HabitStatistics {
  habitId: string;
  habitName: string;
  period: Period;
  /** completedCount / scheduledCount; 0 when scheduledCount is 0 */
  completionRate: number;
  completedCount: number;
  scheduledCount: number;
  periodStart: string;
  periodEnd: string;
}

export interface StatisticsSummary {
  period: Period;
  /** Sum(completedCount) / Sum(scheduledCount); 0 when totalScheduled is 0 */
  overallCompletionRate: number;
  totalCompleted: number;
  totalScheduled: number;
  habitCount: number;
  periodStart: string;
  periodEnd: string;
  habits: HabitStatistics[];
}

export const PERIOD_LABELS: Record<Period, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  all: 'All time',
};

export const ALL_PERIODS: Period[] = ['7d', '30d', '90d', 'all'];
