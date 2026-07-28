# HabitTracker Data Model

> **Status**: Active — last updated for ABCAA-23 (Completion Statistics).

## Core Entities

### User

| Field | Type | Notes |
|-------|------|-------|
| Id | GUID | Primary key |
| Email | string | Unique, used for login |
| PasswordHash | string | Hashed + salted |
| CreatedAt | datetime | UTC |

### Habit

| Field | Type | Notes |
|-------|------|-------|
| Id | GUID | Primary key |
| UserId | GUID | FK → User. All queries scoped by this. |
| Name | string | User-defined label |
| Description | string? | Optional |
| CategoryId | GUID? | FK → Category. Optional. See [category design ADR](adr/0007-habit-category-design.md). |
| FrequencyType | enum | `daily`, `weekdays`, `weekends`, `specific_days`, `custom_interval`. Default: `daily`. Replaces the old `Cadence` field. See [ADR-0004](adr/0004-habit-scheduling-model.md). |
| DaysOfWeek | int[]? | Days of the week (0 = Sunday … 6 = Saturday), matching .NET `DayOfWeek`. Required when FrequencyType = `specific_days`; null otherwise. Stored as a JSON array column. |
| IntervalDays | int? | Repeat every N days. Required when FrequencyType = `custom_interval`; null otherwise. Must be ≥ 1. |
| IntervalStartDate | date? | Anchor date for custom-interval calculation. Required when FrequencyType = `custom_interval`; defaults to the habit's creation date if omitted. |
| CreatedAt | datetime | UTC |
| UpdatedAt | datetime | UTC. Set to CreatedAt initially, updated on every edit. |
| ArchivedAt | datetime? | Soft delete |

### HabitEntry

| Field | Type | Notes |
|-------|------|-------|
| Id | GUID | Primary key |
| HabitId | GUID | FK → Habit |
| Date | date | Calendar date the completion applies to (user's local date, YYYY-MM-DD). See ADR-0002. |
| CompletedAt | datetime | UTC. The moment the user marked it done. |
| Notes | string? | Optional. Max 500 characters. Immutable after creation. |

### Category

| Field | Type | Notes |
|-------|------|-------|
| Id | GUID | Primary key |
| Name | string | Max 50 chars. Predefined: Health, Fitness, Learning, Productivity, Finance, Personal. |
| UserId | GUID? | Null = system-defined (seeded); non-null = user-created custom category. FK → User. |
| CreatedAt | datetime | UTC |

See [category design ADR](adr/0007-habit-category-design.md) for design rationale.

### Streak (Computed)

Streaks are derived from `HabitEntry` records at query time, not stored as a separate entity. See [ADR-0005](adr/0005-streak-computation.md) for full rationale and algorithm.

**Current streak**: Count of consecutive scheduled dates (working backward from the dashboard date) that have a matching `HabitEntry.Date`. If the dashboard date is scheduled but not yet completed, it is skipped (still pending). Resets to 0 at the first scheduled date with no entry. Does not look back past `Habit.CreatedAt`.

**Best streak**: The longest consecutive run of scheduled dates with matching entries across the habit's entire history (from `CreatedAt` to today).

**Date matching**: `HabitEntry.Date == scheduledDate`. No timezone conversion needed — `HabitEntry.Date` is already the user's local calendar date (see ADR-0002).

**Schedule changes**: Streak recalculation uses the current schedule retroactively. Changing a habit's frequency may change computed streak values for historical data. See ADR-0005 consequences.

### Completion Statistics (Computed)

Completion rates and success percentages are computed at query time from `HabitEntry` records, not stored. The computation uses `HabitEntry.Date` to count completions within a period, and the habit's scheduling fields (`FrequencyType`, `DaysOfWeek`, `IntervalDays`, `IntervalStartDate`) plus `Habit.CreatedAt` to determine scheduled count. See ADR-0005.

## Relationships

```
User 1──* Habit 1──* HabitEntry
User 1──* Category (custom categories)
Category 1──* Habit (optional)
```

## Scheduling Logic

The dashboard uses the following rules to determine whether a habit is scheduled for a given date:

| FrequencyType | Scheduled when… |
|---------------|-----------------|
| `daily` | Always |
| `weekdays` | Date falls on Monday–Friday |
| `weekends` | Date falls on Saturday–Sunday |
| `specific_days` | Date's day-of-week is in `DaysOfWeek` |
| `custom_interval` | `(date − IntervalStartDate).Days % IntervalDays == 0` |

This logic lives in the backend query layer so the frontend receives a pre-filtered list. See [ADR-0004](adr/0004-habit-scheduling-model.md) for design rationale.

## Constraints

- **One completion per habit per day**: Unique constraint on `(HabitId, Date)`. Enforced at the database level. See ADR-0002.
- Streak calculation matches `HabitEntry.Date` against scheduled dates derived from the habit's frequency configuration. See [ADR-0005](adr/0005-streak-computation.md).
- A user cannot have two habits with the same name (unique constraint on `UserId + Name`).
- All timestamps are stored in UTC. Timezone conversion is a presentation concern.
- `HabitEntry.Date` is the user's local calendar date, not derived from `CompletedAt`. This avoids timezone edge cases at day boundaries.
- `DaysOfWeek` values must each be in the range 0–6, and the array must contain at least one element when FrequencyType = `specific_days`.
- `IntervalDays` must be ≥ 1 when FrequencyType = `custom_interval`.

## Indexes

| Index | Columns | Purpose |
|-------|---------|---------|
| `PK_Users` | `Id` | Primary key |
| `UQ_User_Email` | `Email` (unique) | Unique login identity |
| `PK_Habits` | `Id` | Primary key |
| `IX_Habit_UserId` | `UserId` | Fast habit lookup by user |
| `UQ_Habit_UserId_Name` | `UserId, Name` (unique) | Prevent duplicate habit names per user |
| `PK_HabitEntries` | `Id` | Primary key |
| `UQ_HabitEntry_HabitId_Date` | `HabitId, Date` (unique) | One completion per habit per day |
| `IX_HabitEntry_HabitId_Date` | `HabitId, Date DESC` | Streak computation — scan entries in reverse date order. Also serves heatmap and statistics queries. |
| `PK_Categories` | `Id` | Primary key |
| `UQ_Category_UserId_Name` | `UserId, Name` (unique) | Prevent duplicate category names per user (or among system categories) |
| `IX_Habit_CategoryId` | `CategoryId` | Fast lookup of habits by category |
