# ADR-0002: Habit Completion Toggle API

## Status

Accepted

## Context

ABCAA-20 requires one-tap habit completion: a user taps a habit to mark it complete for today, taps again to uncomplete. The API must support:

- Creating a completion entry for a habit on a given date
- Removing that entry (uncomplete)
- Idempotent operations (tapping "complete" twice must not create duplicates)
- Optimistic UI on the frontend (instant feedback, reconcile on server response)

The existing `HabitEntry` entity records completions with a `CompletedAt` UTC timestamp, but has no concept of a calendar date — making it impossible to enforce "one completion per habit per day" at the data layer.

## Decision

### API Design: PUT/DELETE on a date-keyed resource

```
PUT    /api/v1/habits/{habitId}/entries/{date}   → 200 HabitEntry (created or existing)
DELETE /api/v1/habits/{habitId}/entries/{date}   → 204 No Content
```

Where `{date}` is `YYYY-MM-DD` format representing the user's local calendar date.

**PUT** is idempotent — calling it multiple times for the same habit+date returns the same entry. It creates the entry if it doesn't exist, or returns the existing one if it does.

**DELETE** is idempotent — returns 204 whether or not an entry existed.

### Data Model: Add `Date` field to `HabitEntry`

Add a `date` column (`date` type, not datetime) to `HabitEntry` representing the calendar date the completion applies to. This is the user's local date, not derived from the UTC `CompletedAt` timestamp, avoiding timezone edge cases.

Add a unique constraint on `(HabitId, Date)` to enforce one completion per habit per calendar day at the database level.

### Date Validation

For this story, the backend validates that `{date}` is today's date (with ±1 day tolerance to handle timezone boundaries near midnight). This restriction is enforced in the endpoint, not the data model, so it can be relaxed when past-date completion is added later.

### Why date-keyed instead of ID-keyed

The natural key for "today's completion" is `(habitId, date)`, not a GUID. Using the date as the URL path segment:
- Makes the toggle trivially simple — frontend PUTs/DELETEs the same URL
- Eliminates the need for the frontend to track entry GUIDs
- Maps directly to the unique constraint

## Alternatives Considered

1. **POST to create + DELETE by entry ID**: More traditional REST but requires the frontend to know the entry's GUID to delete it, adding unnecessary complexity for a toggle operation.

2. **Single POST with toggle semantics**: Non-standard — POST is not idempotent by convention, and toggle semantics in a create endpoint are surprising.

3. **PATCH on the habit itself** (`{ completedToday: true }`): Conflates habit metadata with completion tracking. Violates the `Habit 1--* HabitEntry` relationship.

## Consequences

**Positive:**
- Idempotent by design — safe for optimistic UI and retries.
- Natural key in the URL makes the toggle API trivial for frontend consumers.
- Unique constraint prevents duplicate completions at the DB level.
- Forward-compatible: removing the date validation opens past-date completion without changing the API shape.

**Negative:**
- Date-keyed URLs are less conventional than GUID-keyed. Acceptable tradeoff for the toggle use case.
- The `Date` field introduces a denormalization (date could theoretically be derived from `CompletedAt` + user timezone). Acceptable because timezone-safe derivation is complex and error-prone.

**Triggered by:** ABCAA-20 One-Tap Habit Completion
