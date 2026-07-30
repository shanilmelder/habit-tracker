# ADR-0005: Completion Statistics Computation

## Status

Accepted

## Context

ABCAA-23 requires displaying per-habit and overall completion rates as percentages (completed / scheduled) for configurable time periods (7 days, 30 days, 90 days, all time). Statistics must update immediately when completions change.

Key inputs:
- `HabitEntry.Date` tells us which calendar dates have completions (ADR-0002).
- `Habit.FrequencyType` and related scheduling fields (ADR-0004) tell us which dates were scheduled.
- `Habit.CreatedAt` determines the earliest possible scheduled date.
- The system already computes streaks at query time rather than storing them (system-design.md principle #3).

The central question: **compute on read or materialize into a table?**

## Decision

### 1. Compute at Query Time — No Stored Statistics

Statistics are derived from `HabitEntry` records on each request, consistent with the streak computation approach. No `HabitStatistic` table or materialized view.

**Rationale:** For the expected data volume (single-user app, ~10 habits, ~365 entries/habit/year), the computation is trivial — a GROUP BY + COUNT over HabitEntry filtered by date range, compared against a scheduled-count value. Materializing would add write-time complexity (triggers or application-level cache invalidation on every entry create/delete) with no measurable performance benefit. If scale demands it, PostgreSQL materialized views or application-level caching can be added without changing the API contract.

### 2. Scheduled Count Calculation

The number of scheduled days in a period depends on `FrequencyType`:

| FrequencyType | Scheduled days in [start, end] |
|---------------|-------------------------------|
| `daily` | Every calendar day |
| `weekdays` | Days where `DayOfWeek` is Mon–Fri |
| `weekends` | Days where `DayOfWeek` is Sat–Sun |
| `specific_days` | Days where `DayOfWeek` ∈ `DaysOfWeek` |
| `custom_interval` | Days where `(date − IntervalStartDate).Days % IntervalDays == 0` |

The effective period start is `max(periodStart, habit.CreatedAt date)` — a habit cannot be "missed" before it existed.

For `daily`, `weekdays`, `weekends`, and `specific_days`, the count can be computed arithmetically (no iteration needed) using day-of-week arithmetic on the date range. For `custom_interval`, iterate or use a modulo formula on the range length.

### 3. Completed Count Calculation

`SELECT COUNT(*) FROM HabitEntry WHERE HabitId = @id AND Date BETWEEN @start AND @end`

This leverages the existing unique constraint on `(HabitId, Date)` — each date has at most one entry, so COUNT gives the correct number of completed days.

### 4. API Shape

Two endpoints:

- `GET /habits/{habitId}/statistics?period=7d|30d|90d|all` — single habit
- `GET /statistics/summary?period=7d|30d|90d|all` — aggregate across all active habits, includes per-habit breakdown

The summary endpoint includes a `habits[]` array with per-habit statistics so the frontend can render both the overall rate and individual rates from a single request — avoiding N+1 API calls.

`completionRate = completedCount / scheduledCount`, or `0` when `scheduledCount` is `0` (e.g., a habit created today with a custom interval whose first scheduled day hasn't arrived).

### 5. Period Calculation

| Period value | `periodStart` | `periodEnd` |
|-------------|---------------|-------------|
| `7d` | today − 6 days | today |
| `30d` | today − 29 days | today |
| `90d` | today − 89 days | today |
| `all` | habit creation date (per-habit) or earliest active habit creation date (summary) | today |

"Today" is determined by the same mechanism used elsewhere: the frontend passes the user's local date or the server defaults to UTC. This matches the existing `/habits/today?date=` pattern.

### 6. Real-Time Updates

Since statistics are computed, they automatically reflect the latest data. The frontend uses TanStack Query's mutation invalidation: when a HabitEntry is created or deleted, the mutation's `onSuccess` invalidates the statistics query keys. The next render re-fetches fresh computed statistics. No websockets, no polling, no server-push needed.

### 7. Backend Implementation: Vertical Slice

Add a `Statistics` feature slice:

```
src/HabitTracker.Api/Features/
└── Statistics/
    ├── StatisticsEndpoints.cs
    ├── GetHabitStatistics.cs
    ├── GetStatisticsSummary.cs
    └── ScheduledDaysCalculator.cs
```

`ScheduledDaysCalculator` is a pure function that takes a `FrequencyType`, scheduling fields, and a date range, and returns the scheduled count. This logic is shared with streak computation if/when that needs the same calculation.

## Alternatives Considered

1. **Materialized statistics table updated on entry create/delete**: Guarantees O(1) read but adds write-side complexity. Every entry mutation must update the statistics row, handling edge cases like entry deletion, date changes, and schedule changes. Not worth the complexity at current scale. Can be added behind the same API contract if needed.

2. **PostgreSQL materialized view with periodic refresh**: Lower write-side complexity than option 1, but introduces staleness — the acceptance criteria require real-time updates, so `REFRESH MATERIALIZED VIEW` on every mutation is equivalent to option 1's complexity.

3. **Client-side computation**: The frontend already has the habit entries via other endpoints. It could compute statistics locally. Rejected because: (a) the scheduled-count logic requires frequency-type knowledge that shouldn't leak to the frontend, (b) the frontend would need all entries in the period loaded (no pagination), and (c) it duplicates business logic across frontend and backend.

## Consequences

**Positive:**
- Zero write-side overhead — no cache invalidation, no triggers, no materialized views.
- Immediate consistency — statistics always reflect current data.
- Same architectural pattern as streaks — one computation approach, not two.
- API contract is future-proof: if we later add materialized views or caching, the response shape doesn't change.
- `ScheduledDaysCalculator` is reusable for streak computation and any future analytics.

**Negative:**
- Read cost scales with entry count per habit per period. At worst (all-time, 5 years of daily entries), this is ~1,825 rows per habit — well within acceptable query time for PostgreSQL with an index on `(HabitId, Date)`.
- The summary endpoint queries all active habits in one request, so its cost is proportional to habit count × entries per habit. Acceptable for single-user scale.

**Triggered by:** ABCAA-23 Completion Statistics & Success Rates
