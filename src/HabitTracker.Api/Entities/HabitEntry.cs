namespace HabitTracker.Api.Entities;

public class HabitEntry
{
    public Guid Id { get; set; }
    public Guid HabitId { get; set; }
    public Habit Habit { get; set; } = null!;

    // User's local calendar date — not derived from CompletedAt (see ADR-0002).
    public DateOnly Date { get; set; }
    public DateTime CompletedAt { get; set; }
    public string? Notes { get; set; }
}
