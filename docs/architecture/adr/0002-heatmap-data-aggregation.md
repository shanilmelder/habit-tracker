# ADR-0002: Heatmap Data Aggregation Strategy

## Status

Accepted

## Context

ABCAA-24 requires a GitHub-style contribution heatmap showing daily habit completion counts over the past 12 months. The heatmap needs to support two views: per-habit and all-habits combined.

We need to decide how daily counts are computed:

1. **Query-time aggregation** — `GROUP BY date` on `HabitEntry` each time the heatmap loads.
2. **Materialized daily counts** — a separate `DailyCompletionCount` table updated on each completion, queried directly for the heatmap.

## Decision

Use **query-time aggregation** — compute daily counts from `HabitEntry` records via `GROUP BY date` at request time. No materialized aggregation table.

Query shape (pseudo-SQL):

```sql
SELECT date, COUNT(*) AS count
FROM HabitEntry e
JOIN Habit h ON e.HabitId = h.Id
WHERE h.UserId = @userId
  AND e.Date BETWEEN @from AND @to
  -- AND e.HabitId = @habitId  (when filtering by habit)
GROUP BY e.Date
ORDER BY e.Date
```

The response is sparse: only dates with `count >= 1` are returned. The frontend fills gaps with zero. For 12 months this is at most ~365 rows, typically far fewer.

## Consequences

**Positive:**

- Consistent with the existing design principle: derived data is computed, not stored redundantly (same approach as streaks — see `system-design.md`).
- No write-path complexity — completions and uncompletes don't need to maintain a secondary table.
- No risk of aggregation drift (materialized counts going out of sync with actual entries).
- The query is simple and efficient with an index on `(HabitId, Date)` which already supports the entry listing endpoint.

**Negative:**

- Query cost grows linearly with the number of entries in the range. For a single user with ~10 habits over 12 months, worst case is ~3,650 rows scanned — trivial for any relational database.
- If we later add multi-year ranges or very high-frequency habits, we may need to revisit. Mitigation: the API already accepts `from`/`to` parameters, so the frontend controls the window size.

**When to revisit:**

If profiling shows the heatmap query exceeding 50ms at p95 under realistic load, introduce a materialized view or caching layer. File a new ADR at that point.

## References

- ABCAA-24: Progress Heatmap (GitHub-Style Contribution Graph)
- ABCAA-23: Completion Statistics & Success Rates (dependency)
- `openapi.yaml` — `GET /heatmap` endpoint
