import { apiFetch } from '../../api/client';
import type { HabitEntry, TodayDashboard } from './types';

export function fetchTodayDashboard(date: string): Promise<TodayDashboard> {
  return apiFetch<TodayDashboard>(`/habits/today?date=${date}`);
}

export function completeHabit(habitId: string, date: string): Promise<HabitEntry> {
  return apiFetch<HabitEntry>(`/habits/${habitId}/entries/by-date/${date}`, {
    method: 'PUT',
  });
}

export function uncompleteHabit(habitId: string, date: string): Promise<void> {
  return apiFetch<void>(`/habits/${habitId}/entries/by-date/${date}`, {
    method: 'DELETE',
  });
}
