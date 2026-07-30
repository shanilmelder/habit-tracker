using System.Security.Claims;
using HabitTracker.Api.Infrastructure.Database;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Api.Features.Statistics;

public static class GetStatisticsSummary
{
    public static async Task<Ok<StatisticsSummaryResponse>> Handle(
        AppDbContext db,
        ClaimsPrincipal user,
        string period = "7d")
    {
        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var normalizedPeriod = period is "7d" or "30d" or "90d" or "all" ? period : "7d";

        var habits = await db.Habits
            .Where(h => h.UserId == userId && h.ArchivedAt == null)
            .ToListAsync();

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var periodEnd = today;

        // For "all", the outer period starts at the earliest active habit's creation date.
        // For fixed periods, use the standard date offset.
        var periodStart = normalizedPeriod switch
        {
            "all" when habits.Count > 0 => habits.Min(h => DateOnly.FromDateTime(h.CreatedAt)),
            "all" => today,
            "30d" => today.AddDays(-29),
            "90d" => today.AddDays(-89),
            _ => today.AddDays(-6)   // "7d"
        };

        // Load all entry dates for active habits from the outer period start in one query.
        // Per-habit filtering to effectiveStart is done in memory below.
        var habitIds = habits.Select(h => h.Id).ToList();
        var entryDates = await db.HabitEntries
            .Where(e => habitIds.Contains(e.HabitId) && e.Date >= periodStart && e.Date <= periodEnd)
            .Select(e => new { e.HabitId, e.Date })
            .ToListAsync();

        var habitStats = habits.Select(habit =>
        {
            var habitCreatedDate = DateOnly.FromDateTime(habit.CreatedAt);
            var effectiveStart = habitCreatedDate > periodStart ? habitCreatedDate : periodStart;
            var intervalAnchor = habit.IntervalStartDate ?? habitCreatedDate;

            var completedCount = entryDates
                .Count(e => e.HabitId == habit.Id && e.Date >= effectiveStart);

            var scheduledCount = ScheduledDaysCalculator.Calculate(
                habit.FrequencyType,
                habit.DaysOfWeek,
                habit.IntervalDays,
                intervalAnchor,
                effectiveStart,
                periodEnd);

            var completionRate = scheduledCount > 0 ? (double)completedCount / scheduledCount : 0.0;

            return new HabitStatisticsResponse(
                HabitId: habit.Id,
                HabitName: habit.Name,
                Period: normalizedPeriod,
                CompletionRate: completionRate,
                CompletedCount: completedCount,
                ScheduledCount: scheduledCount,
                PeriodStart: effectiveStart,
                PeriodEnd: periodEnd);
        }).ToList();

        var totalCompleted = habitStats.Sum(h => h.CompletedCount);
        var totalScheduled = habitStats.Sum(h => h.ScheduledCount);
        var overallRate = totalScheduled > 0 ? (double)totalCompleted / totalScheduled : 0.0;

        return TypedResults.Ok(new StatisticsSummaryResponse(
            Period: normalizedPeriod,
            OverallCompletionRate: overallRate,
            TotalCompleted: totalCompleted,
            TotalScheduled: totalScheduled,
            HabitCount: habits.Count,
            PeriodStart: periodStart,
            PeriodEnd: periodEnd,
            Habits: habitStats));
    }
}
