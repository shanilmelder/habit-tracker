import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { habitKeys } from './queryKeys';
import { fetchTodayDashboard, completeHabit, uncompleteHabit } from './api';
import { useInvalidateStatistics } from '../statistics';
import type { TodayDashboard } from './types';

function getTodayDateString(): string {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export function useTodayDashboard() {
  const date = getTodayDateString();
  return useQuery({
    queryKey: habitKeys.todayDashboard(date),
    queryFn: () => fetchTodayDashboard(date),
  });
}

export interface ToggleVariables {
  habitId: string;
  currentlyCompleted: boolean;
}

export function useToggleCompletion() {
  const queryClient = useQueryClient();
  const invalidateStatistics = useInvalidateStatistics();
  const date = getTodayDateString();
  const queryKey = habitKeys.todayDashboard(date);

  return useMutation<void, Error, ToggleVariables, { previous: TodayDashboard | undefined }>({
    mutationFn: async ({ habitId, currentlyCompleted }) => {
      if (currentlyCompleted) {
        await uncompleteHabit(habitId, date);
      } else {
        await completeHabit(habitId, date);
      }
    },
    onMutate: async ({ habitId, currentlyCompleted }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TodayDashboard>(queryKey);
      queryClient.setQueryData<TodayDashboard>(queryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          habits: old.habits.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  completedToday: !currentlyCompleted,
                  todayEntryId: !currentlyCompleted ? 'optimistic' : null,
                }
              : h,
          ),
        };
      });
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: async () => {
      await invalidateStatistics();
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}
