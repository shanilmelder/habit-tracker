namespace HabitTracker.Api.Features.Entries;

public static class EntriesEndpoints
{
    public static IEndpointRouteBuilder MapEntriesEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1").RequireAuthorization();

        group.MapPut("/habits/{habitId:guid}/entries/by-date/{date}", CompleteHabit.Handle)
            .WithName("completeHabit")
            .WithTags("Habit Entries");

        group.MapDelete("/habits/{habitId:guid}/entries/by-date/{date}", UncompleteHabit.Handle)
            .WithName("uncompleteHabit")
            .WithTags("Habit Entries");

        return app;
    }
}

public record HabitEntryResponse(Guid Id, Guid HabitId, DateOnly Date, DateTime CompletedAt, string? Notes);
public record CompleteHabitRequest(string? Notes);
