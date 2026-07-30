namespace HabitTracker.Api.Features.Statistics;

public static class StatisticsEndpoints
{
    public static IEndpointRouteBuilder MapStatisticsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1").RequireAuthorization();

        group.MapGet("/habits/{habitId:guid}/statistics", GetHabitStatistics.Handle)
            .WithName("getHabitStatistics")
            .WithTags("Statistics");

        group.MapGet("/statistics/summary", GetStatisticsSummary.Handle)
            .WithName("getStatisticsSummary")
            .WithTags("Statistics");

        return app;
    }
}

public record HabitStatisticsResponse(
    Guid HabitId,
    string HabitName,
    string Period,
    double CompletionRate,
    int CompletedCount,
    int ScheduledCount,
    DateOnly PeriodStart,
    DateOnly PeriodEnd);

public record StatisticsSummaryResponse(
    string Period,
    double OverallCompletionRate,
    int TotalCompleted,
    int TotalScheduled,
    int HabitCount,
    DateOnly PeriodStart,
    DateOnly PeriodEnd,
    IReadOnlyList<HabitStatisticsResponse> Habits);

public record ErrorResponse(string Code, string Message);
