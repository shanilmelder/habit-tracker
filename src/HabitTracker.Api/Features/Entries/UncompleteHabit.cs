using System.Security.Claims;
using HabitTracker.Api.Features.Statistics;
using HabitTracker.Api.Infrastructure.Database;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Api.Features.Entries;

public static class UncompleteHabit
{
    public static async Task<Results<NoContent, NotFound<ErrorResponse>>> Handle(
        Guid habitId,
        DateOnly date,
        AppDbContext db,
        ClaimsPrincipal user)
    {
        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var habit = await db.Habits
            .Where(h => h.Id == habitId && h.UserId == userId)
            .FirstOrDefaultAsync();

        if (habit is null)
            return TypedResults.NotFound(new ErrorResponse("habit_not_found", "Habit not found."));

        await db.HabitEntries
            .Where(e => e.HabitId == habitId && e.Date == date)
            .ExecuteDeleteAsync();

        return TypedResults.NoContent();
    }
}
