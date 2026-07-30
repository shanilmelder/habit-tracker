# ADR-0002: Habit Completion Notes

## Status

Accepted

## Context

ABCAA-26 requires users to optionally attach a short text note when completing a habit, for reflection and context tracking. Key design questions:

1. Where to store the note — as part of `HabitEntry` or in a separate entity?
2. What length limit to enforce, and where?
3. Whether notes should be editable after creation.
4. How this interacts with the one-tap completion flow (notes must be optional).
5. How to model the completion date to avoid timezone edge cases.
6. Whether multiple completions per day are allowed.

## Decision

**Store notes inline on `HabitEntry.Notes`** (nullable string, max 500 characters). The field already exists in the data model — this ADR formalizes its constraints and behavior.

Key choices:

1. **Inline storage**: Notes are a property of `HabitEntry`, not a separate entity. A note without a completion has no meaning, so a 1:1 relationship stored on the same row is the simplest correct model. No join needed to display completion history with notes.

2. **500-character limit**: Enforced at three layers — database column constraint (`nvarchar(500)` / `varchar(500)`), backend validation (reject requests exceeding 500 chars before hitting the database), and frontend character counter (prevent submission and show remaining count). The 500-char limit is a product requirement from ABCAA-26.

3. **Immutable after creation**: Notes cannot be edited or deleted after the entry is saved. This keeps the API surface small (no PATCH/DELETE on entries), avoids versioning complexity, and aligns with the "out of scope" statement in ABCAA-26. If editing is needed later, it should get its own story and ADR.

4. **Optional field**: The `POST /habits/{habitId}/entries` endpoint accepts an optional request body. When the body is omitted or `notes` is null/absent, the completion is recorded without a note — preserving the one-tap flow. The frontend should support both a quick-complete action (no body) and an "add note" expansion that sends the body.

5. **No empty-string notes**: Backend should normalize empty strings to null. A note is either meaningful text or absent — there is no semantic difference between "" and null for this feature.

6. **Explicit calendar date**: `HabitEntry.Date` is a date-only field (YYYY-MM-DD) representing the user's local calendar date, sent by the client. It is not derived from `CompletedAt` (which is a UTC timestamp). This avoids timezone edge cases where a completion at 11:55pm local time would appear on the wrong day if the server converted UTC to the user's timezone incorrectly. The client knows the user's local date and sends it explicitly. Defaults to "today" in the user's timezone if omitted from the request.

7. **One completion per habit per day**: Unique constraint on `(HabitId, Date)` enforced at the database level. A second completion attempt for the same habit on the same date returns 409 Conflict. This prevents accidental double-taps and keeps streak calculation straightforward.

## Consequences

**Positive:**
- Zero additional tables or joins — notes come "for free" on the existing `HabitEntry` read path.
- Simple API: one endpoint handles both noted and un-noted completions.
- Frontend can progressively disclose the notes field without changing the completion action.

**Negative:**
- No note editing — users who make a typo must live with it. Acceptable per the current scope; revisit if user feedback demands it.
- 500-char limit is a hard product decision. If users want longer reflections, this becomes a schema migration. Mitigated by choosing a reasonable initial limit and validating at all layers so the constraint is easy to find and change.

**Risks:**
- If a future feature needs rich text or attachments on entries, the inline string field won't suffice. Mitigation: that's explicitly out of scope; a separate `EntryAttachment` entity or similar would be introduced via its own ADR if needed.
