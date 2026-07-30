using System.Security.Claims;
using HabitTracker.Api.Entities;
using HabitTracker.Api.Features.Statistics;
using HabitTracker.Api.Infrastructure.Database;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Api.Features.Entries;

public static class CompleteHabit
{
    public static async Task<Results<Ok<HabitEntryResponse>, NotFound<ErrorResponse>, BadRequest<ErrorResponse>>> Handle(
        Guid habitId,
        DateOnly date,
        CompleteHabitRequest? body,
        AppDbContext db,
        ClaimsPrincipal user)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (date < today.AddDays(-1) || date > today.AddDays(1))
            return TypedResults.BadRequest(new ErrorResponse("date_out_of_range", "Date must be within ±1 day of today."));

        if (body?.Notes?.Length > 500)
            return TypedResults.BadRequest(new ErrorResponse("notes_too_long", "Notes must not exceed 500 characters."));

        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var habit = await db.Habits
            .Where(h => h.Id == habitId && h.UserId == userId)
            .FirstOrDefaultAsync();

        if (habit is null)
            return TypedResults.NotFound(new ErrorResponse("habit_not_found", "Habit not found."));

        var existing = await db.HabitEntries
            .Where(e => e.HabitId == habitId && e.Date == date)
            .FirstOrDefaultAsync();

        if (existing is not null)
            return TypedResults.Ok(ToResponse(existing));

        var entry = new HabitEntry
        {
            Id = Guid.NewGuid(),
            HabitId = habitId,
            Date = date,
            CompletedAt = DateTime.UtcNow,
            Notes = body?.Notes
        };

        db.HabitEntries.Add(entry);
        await db.SaveChangesAsync();

        return TypedResults.Ok(ToResponse(entry));
    }

    private static HabitEntryResponse ToResponse(HabitEntry e) =>
        new(e.Id, e.HabitId, e.Date, e.CompletedAt, e.Notes);
}
