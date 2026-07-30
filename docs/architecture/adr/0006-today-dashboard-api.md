# ADR-0006: Today's Habit Dashboard API

## Status

Accepted

## Context

ABCAA-19 requires a dashboard showing all active habits scheduled for today with completion status, grouped by category. The frontend needs a single endpoint to render its landing page without assembling data from multiple calls.

Key requirements:
- Show habits scheduled for today (using scheduling logic from ADR-0004)
- Include completion status (boolean + entry ID) for each habit
- Include category for grouping
- Support the frontend passing its local date to avoid server-timezone mismatch
- Return only active (non-archived) habits

## Decision

### Dedicated dashboard endpoint

```
GET /api/v1/habits/today?date=YYYY-MM-DD
```

A dedicated endpoint rather than composing from `GET /habits` + per-habit entry queries. The backend pre-filters by schedule eligibility, joins completion status, and returns a flat list — one round-trip, one query.

### Response shape: `TodayDashboard`

```json
{
  "date": "2026-07-29",
  "habits": [
    {
      "id": "...",
      "name": "Morning Run",
      "category": { "id": "...", "name": "Health" },
      "frequencyType": "daily",
      "completedToday": false,
      "todayEntryId": null
    }
  ]
}
```

`TodayHabit` is a projection — it omits fields the dashboard doesn't need (description, scheduling details, timestamps) and adds derived fields (`completedToday`, `todayEntryId`) that don't belong on the entity schema.

### Date parameter

The `date` query param is optional, defaulting to the server's UTC date. The frontend should always pass the browser's local date (`new Date().toISOString().slice(0, 10)`) to avoid off-by-one errors near midnight UTC.

### Default sort order

Habits are returned ordered by category name (nulls last), then by habit name. This matches the "grouped by category" requirement and provides a stable order for the UI without requiring client-side sorting.

### Category as embedded object

The category field embeds the full `Category` object (id + name) rather than just the ID, consistent with the category design ADR. This allows the frontend to render category labels without a separate lookup.

## Alternatives Considered

1. **`GET /habits` with a `scheduledFor` query param**: Would overload the general list endpoint with scheduling logic. The dashboard response shape (with `completedToday`) differs from the CRUD response, making a shared endpoint awkward.

2. **Two calls: `GET /habits` + `GET /habits/{id}/entries/by-date/{date}` per habit**: N+1 queries. Unacceptable for a landing page.

3. **WebSocket/push for real-time updates**: Over-engineering for Sprint 1. The dashboard is request/response; TanStack Query's `refetchOnWindowFocus` is sufficient.

## Consequences

**Positive:**
- Single endpoint, single query — fast dashboard load.
- Response is a projection tailored to the dashboard, keeping the shape minimal and stable.
- Date parameter makes timezone handling explicit and testable.
- Sort order is server-controlled, ensuring consistency across clients.

**Negative:**
- Adds a read-only view endpoint that partially duplicates the habit list. Acceptable — the two serve different use cases and the dashboard joins completion data that the list doesn't.

**Triggered by:** ABCAA-19 Today's Habit Dashboard
