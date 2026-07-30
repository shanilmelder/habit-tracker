namespace HabitTracker.Api.Entities;

public class Habit
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }
    public FrequencyType FrequencyType { get; set; } = FrequencyType.Daily;

    // Required when FrequencyType = SpecificDays; null otherwise.
    // Values 0–6 matching .NET DayOfWeek (0 = Sunday). Stored as JSON array column.
    public int[]? DaysOfWeek { get; set; }

    // Required when FrequencyType = CustomInterval; null otherwise. Must be >= 1.
    public int? IntervalDays { get; set; }

    // Anchor date for custom-interval calculation. Defaults to CreatedAt if omitted.
    public DateOnly? IntervalStartDate { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime? ArchivedAt { get; set; }

    public ICollection<HabitEntry> Entries { get; set; } = [];
}
