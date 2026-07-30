using HabitTracker.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Api.Infrastructure.Database;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Habit> Habits => Set<Habit>();
    public DbSet<HabitEntry> HabitEntries => Set<HabitEntry>();
    public DbSet<Category> Categories => Set<Category>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(b =>
        {
            b.HasKey(u => u.Id);
            b.HasIndex(u => u.Email).IsUnique();
            b.Property(u => u.Email).IsRequired();
        });

        modelBuilder.Entity<Category>(b =>
        {
            b.HasKey(c => c.Id);
            b.HasOne(c => c.User)
                .WithMany(u => u.Categories)
                .HasForeignKey(c => c.UserId)
                .IsRequired(false);
        });

        modelBuilder.Entity<Habit>(b =>
        {
            b.HasKey(h => h.Id);
            b.HasIndex(h => h.UserId);
            b.HasIndex(h => new { h.UserId, h.Name }).IsUnique();
            b.Property(h => h.FrequencyType).HasConversion<string>();
            b.Property(h => h.DaysOfWeek).HasColumnType("jsonb");
            b.HasOne(h => h.User)
                .WithMany(u => u.Habits)
                .HasForeignKey(h => h.UserId);
            b.HasOne(h => h.Category)
                .WithMany(c => c.Habits)
                .HasForeignKey(h => h.CategoryId)
                .IsRequired(false);
        });

        modelBuilder.Entity<HabitEntry>(b =>
        {
            b.HasKey(e => e.Id);
            b.HasIndex(e => new { e.HabitId, e.Date }).IsUnique();
            b.HasOne(e => e.Habit)
                .WithMany(h => h.Entries)
                .HasForeignKey(e => e.HabitId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
