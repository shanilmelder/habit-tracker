# HabitTracker Data Model

> **Status**: Placeholder — to be refined when the first data-touching feature begins.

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
| Cadence | enum | Daily, Weekly, Custom |
| CreatedAt | datetime | UTC |
| ArchivedAt | datetime? | Soft delete |

### HabitEntry

| Field | Type | Notes |
|-------|------|-------|
| Id | GUID | Primary key |
| HabitId | GUID | FK → Habit |
| CompletedAt | datetime | UTC. The moment the user marked it done. |
| Notes | string? | Optional |

### Streak (Computed)

Streaks are derived from `HabitEntry` records at query time, not stored as a separate entity. If performance requires caching, this will be revisited via ADR.

## Relationships

```
User 1──* Habit 1──* HabitEntry
```

## Constraints

- `HabitEntry.CompletedAt` must fall within the habit's cadence window to count toward a streak.
- A user cannot have two habits with the same name (unique constraint on `UserId + Name`).
- All timestamps are stored in UTC. Timezone conversion is a presentation concern.
