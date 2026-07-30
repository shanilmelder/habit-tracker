export interface HabitEntry {
  id: string;
  habitId: string;
  /** YYYY-MM-DD, user's local date */
  date: string;
  completedAt: string;
  notes: string | null;
}

export interface Category {
  id: string;
  name: string;
  isSystem: boolean;
}

export type FrequencyType =
  | 'daily'
  | 'weekdays'
  | 'weekends'
  | 'specific_days'
  | 'custom_interval';

export interface TodayHabit {
  id: string;
  name: string;
  category: Category | null;
  frequencyType: FrequencyType;
  completedToday: boolean;
  todayEntryId: string | null;
  currentStreak: number;
  bestStreak: number;
}

export interface TodayDashboard {
  /** YYYY-MM-DD */
  date: string;
  habits: TodayHabit[];
}
