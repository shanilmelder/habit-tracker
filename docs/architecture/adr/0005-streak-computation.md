# ADR-0005: Schedule-Aware Streak Computation

## Status

Accepted

## Context

ABCAA-22 (Streak Tracking) requires computing current and best streaks per habit. Key requirements:

- Current streak: consecutive scheduled completions counting backward from today
- Best streak: longest consecutive scheduled completion run in habit history
- Non-scheduled days must not break streaks (e.g., a weekday-only habit keeps its streak over the weekend)
- Streak resets when a scheduled day is missed
- Real-time updates when habits are completed or uncompleted
- Schedule types (from ADR-0004): `daily`, `weekdays`, `weekends`, `specific_days`, `custom_interval`

The data model states: "Streaks are derived from `HabitEntry` records at query time, not stored as a separate entity." `HabitEntry.Date` stores the user's local calendar date (see ADR-0002), so timezone conversion is not needed for streak calculation.

## Decision

### 1. Compute streaks at query time — no separate streak table

Streaks are computed from `HabitEntry` records on every request. No `HabitStreak` entity or cached values.

**Rationale**: For a single-user personal tracker, data volume is small (≤365 entries/year/habit for a daily habit). An O(n) scan per habit is negligible. Stored streaks would require synchronization logic on every entry mutation and schedule change — complexity not justified at this scale.

### 2. Schedule-aware algorithm

The algorithm uses the scheduling rules from ADR-0004 to determine "scheduled dates":

| FrequencyType | Scheduled when… |
|---------------|------------------|
| `daily` | Always |
| `weekdays` | Date is Monday–Friday |
| `weekends` | Date is Saturday–Sunday |
| `specific_days` | Date's day-of-week ∈ `DaysOfWeek` |
| `custom_interval` | `(date − IntervalStartDate).Days % IntervalDays == 0` |

**Current streak algorithm:**

1. Receive the user's "today" date from the dashboard request (`date` query parameter on `GET /habits/today`).
2. Generate scheduled dates in descending order starting from today.
3. If today is scheduled but has no `HabitEntry` with a matching `Date`, skip it (today is still "pending" — the user has until end of day).
4. Count consecutive scheduled dates that have a matching `HabitEntry.Date`.
5. Stop at the first scheduled date without a matching entry.
6. Do not look further back than `Habit.CreatedAt` (a habit cannot have a streak before it existed).

**Best streak algorithm:**

1. Generate all scheduled dates from `Habit.CreatedAt` to today (ascending).
2. Walk forward, tracking the longest consecutive run of scheduled dates that have a matching `HabitEntry.Date`.
3. Return the maximum run length.

**Entry-to-date matching**: An entry matches a scheduled date when `HabitEntry.Date == scheduledDate`. Since `HabitEntry.Date` is already the user's local calendar date (set by the client at creation time, see ADR-0002), no timezone conversion is needed.

### 3. Streak data inline in dashboard response

`currentStreak` and `bestStreak` are added to the `TodayHabitItem` schema returned by `GET /habits/today`. No separate `/streak` endpoint. This avoids N+1 requests for the dashboard view and satisfies the AC "current streak count visible on the dashboard next to each habit."

### 4. Real-time update via dashboard invalidation

When the user completes or uncompletes a habit (PUT/DELETE on `/habits/{habitId}/entries/by-date/{date}`), the frontend invalidates the dashboard query. TanStack Query refetches `GET /habits/today`, which returns recalculated streak values.

The toggle endpoints' response shapes (defined in ADR-0002) are not modified. Frontend optimistic updates can increment/decrement the streak count locally before the refetch completes, giving an instant feel.

**Rationale**: Modifying the toggle response to include streak data would couple the completion feature (ABCAA-20) to the streak feature (ABCAA-22). Query invalidation is the standard TanStack Query pattern and keeps features decoupled.

### 5. Schedule changes affect historical streak calculation

When a user changes a habit's schedule, streak recalculation uses the **current** schedule, not a historical snapshot. Past entries on days that are no longer scheduled are ignored in the new calculation.

**Rationale**: Storing schedule-change history adds complexity without clear user value at this stage. The user changed their schedule because it better reflects their intent — applying it retroactively is consistent with that intent.

## Implementation Guidance

### Backend

The streak computation should be a pure function:

```
ComputeStreaks(
    frequencyType: FrequencyType,
    daysOfWeek: int[]?,
    intervalDays: int?,
    intervalStartDate: date?,
    habitCreatedAt: date,
    entries: Set<date>,      -- set of HabitEntry.Date values
    today: date              -- from the request's date parameter
) → { currentStreak: int, bestStreak: int }
```

This function is called once per habit in the dashboard query. The `entries` set can be loaded with a single query per habit (or a batch query for all habits):

```sql
SELECT "Date" FROM "HabitEntries"
WHERE "HabitId" = @habitId
ORDER BY "Date" DESC
```

The index `IX_HabitEntry_HabitId_Date` on `(HabitId, Date DESC)` keeps this fast.

### Frontend

On the dashboard, display `currentStreak` next to each habit. Show `bestStreak` in a tooltip or detail view. After toggling a completion:

1. Optimistically update `currentStreak` (±1) and `completedToday` in the TanStack Query cache.
2. Invalidate the dashboard query to reconcile with server-computed values.
3. If the optimistic value was wrong (edge case: streak was already broken), the refetch corrects it.

## Consequences

**Positive:**

- Zero data redundancy — streaks always reflect the current entry state and schedule
- No migration or sync logic needed when entries are added/removed
- Schedule changes work without cache invalidation
- Pure function — easy to unit-test with various schedule/entry combinations
- No modifications to existing endpoints (completion toggle, statistics)

**Negative:**

- Computation cost grows linearly with habit history. A daily habit tracked for 5 years ≈ 1,825 entries to scan. Still fast with indexed queries, but not O(1).
- Dashboard computes streaks for all habits in one request. 20 daily habits × 2 years ≈ 14,600 entry checks total. Sub-millisecond with proper indexing.
- Cannot answer "what was my streak on date X?" without full recomputation from that point.

**Risks:**

- **Performance at scale**: If the app grows to support team habits or high-frequency tracking, computation cost could become noticeable. *Mitigation*: introduce a materialized `HabitStreak` cache via a separate ADR when performance monitoring indicates need. The index `IX_HabitEntry_HabitId_Date` on `(HabitId, Date DESC)` keeps the query fast.
- **Retroactive schedule surprise**: Changing from daily to weekdays could drop a 30-day streak to 22. *Mitigation*: document this behavior clearly in the UI. Consider a "freeze streak on schedule change" option in a future iteration (out of scope per ABCAA-22).

## References

- ABCAA-22: Streak Tracking (triggering story)
- [ADR-0002](0002-habit-completion-toggle-api.md): Habit Completion Toggle API (defines HabitEntry.Date and toggle endpoints)
- [ADR-0004](0004-habit-scheduling-model.md): Habit Scheduling Model (defines FrequencyType and scheduling rules)
