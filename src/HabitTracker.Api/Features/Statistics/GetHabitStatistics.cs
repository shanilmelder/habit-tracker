using System.Security.Claims;
using HabitTracker.Api.Entities;
using HabitTracker.Api.Infrastructure.Database;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Api.Features.Statistics;

public static class GetHabitStatistics
{
    public static async Task<Results<Ok<HabitStatisticsResponse>, NotFound<ErrorResponse>>> Handle(
        Guid habitId,
        AppDbContext db,
        ClaimsPrincipal user,
        string period = "7d")
    {
        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var habit = await db.Habits
            .Where(h => h.Id == habitId && h.UserId == userId)
            .FirstOrDefaultAsync();

        if (habit is null)
            return TypedResults.NotFound(new ErrorResponse("habit_not_found", "Habit not found."));

        if (habit.ArchivedAt is not null)
            return TypedResults.NotFound(new ErrorResponse("habit_archived", "Habit is archived."));

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var normalizedPeriod = period is "7d" or "30d" or "90d" or "all" ? period : "7d";

        var (rawStart, periodEnd) = ResolveRawPeriod(normalizedPeriod, today, habit);
        var habitCreatedDate = DateOnly.FromDateTime(habit.CreatedAt);
        var effectiveStart = habitCreatedDate > rawStart ? habitCreatedDate : rawStart;

        var completedCount = await db.HabitEntries
            .CountAsync(e => e.HabitId == habitId && e.Date >= effectiveStart && e.Date <= periodEnd);

        var intervalAnchor = habit.IntervalStartDate ?? habitCreatedDate;

        var scheduledCount = ScheduledDaysCalculator.Calculate(
            habit.FrequencyType,
            habit.DaysOfWeek,
            habit.IntervalDays,
            intervalAnchor,
            effectiveStart,
            periodEnd);

        var completionRate = scheduledCount > 0 ? (double)completedCount / scheduledCount : 0.0;

        return TypedResults.Ok(new HabitStatisticsResponse(
            HabitId: habit.Id,
            HabitName: habit.Name,
            Period: normalizedPeriod,
            CompletionRate: completionRate,
            CompletedCount: completedCount,
            ScheduledCount: scheduledCount,
            PeriodStart: effectiveStart,
            PeriodEnd: periodEnd));
    }

    private static (DateOnly start, DateOnly end) ResolveRawPeriod(string period, DateOnly today, Habit habit) =>
        period switch
        {
            "30d" => (today.AddDays(-29), today),
            "90d" => (today.AddDays(-89), today),
            "all" => (DateOnly.FromDateTime(habit.CreatedAt), today),
            _ => (today.AddDays(-6), today)   // "7d" and any normalised fallback
        };
}
