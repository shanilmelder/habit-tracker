# ADR-0007: Habit Category Design

## Status

Accepted

## Context

ABCAA-18 requires habits to have a category. The story specifies six predefined categories (Health, Fitness, Learning, Productivity, Finance, Personal) and the ability for users to create custom categories. We need to decide how to model categories in the database and API.

## Options Considered

### Option A: Category as a free-text string field on Habit
- Simplest implementation — just a `string? Category` column on Habit.
- Predefined categories would be frontend-only suggestions.
- **Rejected**: No way to enforce consistency, list all categories, or distinguish system from custom. Typos create invisible duplicates.

### Option B: Category as an enum
- Fixed set of values at the database/API level.
- **Rejected**: Cannot support custom categories without schema changes. Adding a category requires a migration.

### Option C: Category as a separate entity (chosen)
- `Category` table with `Id`, `Name`, `UserId` (nullable), `CreatedAt`.
- `UserId = null` denotes a predefined system category; non-null denotes a user-created custom category.
- Habit has an optional FK (`CategoryId`) to Category.

## Decision

**Option C: Category as a separate entity.**

Predefined categories are seeded into the database during the initial migration. Custom categories are created per-user via a `POST /categories` endpoint.

The Habit response embeds the full Category object (not just the ID) so the frontend doesn't need a separate lookup call.

Category is optional on a habit — users can create habits without assigning a category.

## Consequences

**Positive:**
- Clean separation; categories are reusable across habits.
- Easy to list all available categories (system + user's custom) in a single query.
- Frontend can display a category picker populated from the API.
- Adding new predefined categories is a data migration, not a schema change.

**Negative:**
- Extra table and endpoint compared to a string field.
- Users cannot delete or rename predefined categories (by design — they're system-owned).

**Future considerations:**
- If category management grows (edit, delete, reorder), a dedicated CRUD story will be needed.
- Category deletion must handle habits that reference the deleted category (set to null or block deletion).
