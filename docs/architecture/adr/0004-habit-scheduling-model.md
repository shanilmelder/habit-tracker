# ADR-0004: Habit Scheduling Model

## Status

Accepted

## Context

ABCAA-21 requires users to configure how often a habit recurs. The supported frequency types are:

- **Daily** — every day (the default for new habits)
- **Weekdays** — Monday through Friday
- **Weekends** — Saturday and Sunday
- **Specific days** — user picks individual days of the week
- **Custom interval** — every N days

The dashboard must filter habits to show only those scheduled for the current day. Schedule changes must take effect immediately.

The existing data model used a `Cadence` enum with values `Daily`, `Weekly`, `Custom` — too coarse for these requirements and missing the "which days?" detail entirely.

## Decision

### Replace `Cadence` with three fields on Habit

Add to the `Habit` entity:

| Field | Type | When used |
|-------|------|-----------|
| `FrequencyType` | enum (`daily`, `weekdays`, `weekends`, `specific_days`, `custom_interval`) | Always. Defaults to `daily`. |
| `DaysOfWeek` | int[]? (JSON array column) | Only when `specific_days`. Values are 0–6 matching .NET `DayOfWeek` (0 = Sunday). |
| `IntervalDays` | int? | Only when `custom_interval`. Must be ≥ 1. |
| `IntervalStartDate` | date? | Only when `custom_interval`. Defaults to habit creation date. |

Remove the old `Cadence` column.

### Why inline on Habit, not a separate Schedule entity

The schedule has no independent lifecycle — it is created, read, and updated only as part of the habit. A 1:1 join table adds query cost and migration complexity for no modeling benefit. Nullable columns for the two conditional fields (`DaysOfWeek`, `IntervalDays`/`IntervalStartDate`) are a standard pattern for discriminated unions in relational stores.

### Why an enum instead of always storing days

Daily, Weekdays, and Weekends are semantically distinct presets. Collapsing them into `specific_days` with `[0,1,2,3,4,5,6]` or `[1,2,3,4,5]` loses the user's intent — the UI could not distinguish "user chose Weekdays" from "user manually picked Mon–Fri." Keeping the enum preserves the preset label and simplifies the query logic.

### Dashboard query: "is this habit scheduled for date X?"

The backend evaluates scheduling server-side so the `GET /habits?date=YYYY-MM-DD` endpoint returns only habits relevant to that day. The filter rules:

| FrequencyType | Include when… |
|---------------|---------------|
| `daily` | Always |
| `weekdays` | `X.DayOfWeek` is Monday–Friday |
| `weekends` | `X.DayOfWeek` is Saturday or Sunday |
| `specific_days` | `X.DayOfWeek` ∈ `DaysOfWeek` |
| `custom_interval` | `(X − IntervalStartDate).Days % IntervalDays == 0` |

For relational stores with JSON support (PostgreSQL `jsonb`, SQL Server `OPENJSON`), the `specific_days` check can be done in SQL. The `custom_interval` modulo check is straightforward in SQL (`DATEDIFF(day, IntervalStartDate, @date) % IntervalDays = 0`).

### Validation rules

- `DaysOfWeek` must be non-empty and contain only values 0–6 when `FrequencyType = specific_days`; must be null/absent otherwise.
- `IntervalDays` must be ≥ 1 when `FrequencyType = custom_interval`; must be null/absent otherwise.
- `IntervalStartDate` is optional for `custom_interval` (defaults to habit creation date); must be null/absent otherwise.
- The backend enforces these constraints; the frontend should also validate for UX.

## Alternatives Considered

1. **Separate `HabitSchedule` table (1:1 with Habit)**: Clean from a normalization standpoint but adds an unnecessary join for every habit query. The schedule is always read/written with the habit — there's no access pattern that benefits from the separation.

2. **Always store `DaysOfWeek`, derive the type**: Store `[0,1,2,3,4,5,6]` for Daily, `[1,2,3,4,5]` for Weekdays, etc. Simpler storage but loses the user's semantic intent and makes the custom-interval case awkward (it's not day-of-week based at all).

3. **Cron expression string**: Powerful and extensible but overkill for this feature scope (no time-of-day, no monthly/yearly). Harder for the frontend to render as a picker UI and for the backend to evaluate against a date.

4. **Bitfield for days**: Store days as an integer bitmask (e.g., bit 0 = Sunday, bit 1 = Monday). Compact but less readable in queries and JSON responses. EF Core JSON column support makes the array approach equally storage-efficient with better debuggability.

## Consequences

**Positive:**
- Clean mapping from UI presets (Daily/Weekdays/Weekends) to stored values — no lossy round-trip.
- Dashboard filtering is a simple backend query, not a client-side concern.
- Schedule changes take effect immediately (no caching layer to invalidate).
- Forward-compatible: adding new frequency types (e.g., `monthly`) means adding an enum value and a filter rule, not restructuring the model.
- `DaysOfWeek` as a JSON array is natively supported by both PostgreSQL and SQL Server (via `OPENJSON`).

**Negative:**
- Nullable columns (`DaysOfWeek`, `IntervalDays`, `IntervalStartDate`) require validation logic to ensure they're populated/absent based on `FrequencyType`. This is a standard discriminated-union tradeoff.
- The `custom_interval` modulo query is slightly more expensive than day-of-week checks, but negligible at expected scale.

**Triggered by:** ABCAA-21 Habit Scheduling (Frequency Configuration)
