using HabitTracker.Api.Entities;

namespace HabitTracker.Api.Features.Statistics;

/// <summary>
/// Pure function: counts scheduled days within [periodStart, periodEnd] for a given habit schedule.
/// Effective period start must already be clamped to max(periodStart, habit.CreatedAt date) before calling.
/// </summary>
public static class ScheduledDaysCalculator
{
    public static int Calculate(
        FrequencyType frequencyType,
        int[]? daysOfWeek,
        int? intervalDays,
        DateOnly? intervalStartDate,
        DateOnly periodStart,
        DateOnly periodEnd)
    {
        if (periodStart > periodEnd) return 0;

        return frequencyType switch
        {
            FrequencyType.Daily => periodEnd.DayNumber - periodStart.DayNumber + 1,
            FrequencyType.Weekdays => CountByDaysOfWeek(periodStart, periodEnd, [1, 2, 3, 4, 5]),
            FrequencyType.Weekends => CountByDaysOfWeek(periodStart, periodEnd, [0, 6]),
            FrequencyType.SpecificDays => CountByDaysOfWeek(periodStart, periodEnd, daysOfWeek ?? []),
            FrequencyType.CustomInterval => CountCustomInterval(
                periodStart, periodEnd,
                intervalStartDate!.Value,
                intervalDays!.Value),
            _ => 0
        };
    }

    // Counts occurrences of each target day-of-week in [start, end] using arithmetic — no iteration.
    private static int CountByDaysOfWeek(DateOnly start, DateOnly end, int[] targetDows)
    {
        int count = 0;
        int startDow = (int)start.DayOfWeek;
        foreach (int dow in targetDows)
        {
            int daysToFirst = (dow - startDow + 7) % 7;
            int firstDayNumber = start.DayNumber + daysToFirst;
            if (firstDayNumber > end.DayNumber) continue;
            count += (end.DayNumber - firstDayNumber) / 7 + 1;
        }
        return count;
    }

    // Counts dates d in [start, end] where (d - anchorDate).Days % intervalDays == 0.
    // Uses arithmetic to avoid iterating over every day in the range.
    private static int CountCustomInterval(DateOnly start, DateOnly end, DateOnly anchorDate, int intervalDays)
    {
        int startDiff = start.DayNumber - anchorDate.DayNumber;
        // ((x % n) + n) % n gives the non-negative remainder, handling negative startDiff correctly.
        int mod = ((startDiff % intervalDays) + intervalDays) % intervalDays;
        int daysToFirst = mod == 0 ? 0 : intervalDays - mod;
        int firstDayNumber = start.DayNumber + daysToFirst;
        if (firstDayNumber > end.DayNumber) return 0;
        return (end.DayNumber - firstDayNumber) / intervalDays + 1;
    }
}
