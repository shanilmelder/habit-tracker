export const habitKeys = {
  all: ['habits'] as const,
  todayDashboard: (date: string) => ['habits', 'today', date] as const,
};
