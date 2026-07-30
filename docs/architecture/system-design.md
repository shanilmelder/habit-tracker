# HabitTracker System Design

> **Last updated for**: ABCAA-22 (Streak Tracking)

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript (strict), TanStack Query |
| Backend | .NET 10 Minimal APIs, EF Core |
| Database | PostgreSQL (via EF Core) |
| Auth | JWT-based, single-tenant per user |
| API Style | REST + JSON, versioned (`/api/v1/...`) |

## High-Level Architecture

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────┐
│  React SPA  │──────>│  .NET 10 API     │──────>│ PostgreSQL  │
│  (Browser)  │<──────│  (REST + JSON)   │<──────│             │
└─────────────┘       └──────────────────┘       └─────────────┘
                              │
                       JWT Auth Middleware
```

## Component Responsibilities

### React SPA (Frontend)
- UI rendering and client-side routing
- Server-state management via TanStack Query (habits, categories)
- Form validation (client-side, mirroring server rules)
- Delete confirmation UX (modal/dialog before calling DELETE)
- No business logic beyond validation — the API is authoritative

### .NET 10 API (Backend)
- Business logic and data validation (authoritative)
- Auth enforcement: every query scoped to the authenticated user's ID
- Database access via EF Core
- Seed data: predefined categories created on first migration

### PostgreSQL (Database)
- Persistent storage for users, habits, categories, and entries
- Enforces uniqueness constraints and foreign keys (including `HabitId + Date` on entries)
- Cascade delete from Habit to HabitEntry

## Backend Architecture: Vertical Slices

Organize by feature, not by layer. Each feature (e.g., Habits, Categories) owns its own:
- Endpoint definitions (Minimal API route groups)
- Request/response DTOs
- Validation logic
- EF Core queries

Shared concerns (auth middleware, error handling, EF DbContext) live in a thin infrastructure layer.

```
src/HabitTracker.Api/
├── Features/
│   ├── Habits/
│   │   ├── HabitsEndpoints.cs
│   │   ├── CreateHabit.cs
│   │   ├── UpdateHabit.cs
│   │   ├── DeleteHabit.cs
│   │   ├── GetHabit.cs
│   │   └── ListHabits.cs
│   ├── HabitEntries/
│   │   ├── HabitEntriesEndpoints.cs
│   │   ├── CreateHabitEntry.cs
│   │   ├── GetHabitEntry.cs
│   │   └── ListHabitEntries.cs
│   ├── Statistics/
│   │   ├── StatisticsEndpoints.cs
│   │   ├── GetHabitStatistics.cs
│   │   ├── GetStatisticsSummary.cs
│   │   └── ScheduledDaysCalculator.cs
│   ├── Dashboard/
│   │   ├── DashboardEndpoints.cs
│   │   ├── GetTodayDashboard.cs
│   │   └── StreakCalculator.cs
│   └── Categories/
│       ├── CategoriesEndpoints.cs
│       ├── CreateCategory.cs
│       └── ListCategories.cs
├── Infrastructure/
│   ├── Database/
│   │   ├── AppDbContext.cs
│   │   └── Migrations/
│   ├── Auth/
│   └── Middleware/
├── Entities/
│   ├── User.cs
│   ├── Habit.cs
│   │   ├── HabitEntry.cs
│   └── Category.cs
└── Program.cs
```

## Frontend Architecture

```
src/
├── api/           # Generated or hand-written API client matching openapi.yaml
├── components/    # Shared UI components
├── features/
│   ├── habits/         # Habit list, create/edit form, delete confirmation
│   ├── habit-entries/  # Completion flow (one-tap + optional notes), history view
│   ├── dashboard/      # Today's habits view with streaks, one-tap toggle
│   ├── statistics/     # Completion rates: dashboard summary + per-habit detail
│   └── categories/
├── hooks/         # TanStack Query hooks (useHabits, useCategories, mutations)
└── App.tsx
```

## API Contract Workflow

1. Lead Architect defines/updates `openapi.yaml` before implementation starts.
2. Backend implements endpoints matching the contract exactly.
3. Frontend builds against the contract (types can be generated from the spec).
4. Any contract change requires Lead Architect sign-off and notification to both teams.

## Key Design Principles

1. **Auth at the query layer** — every database query scopes to the authenticated user. No reliance on UI-only guards.
2. **Contract-first** — `openapi.yaml` is the single source of truth for frontend/backend integration.
3. **Computed over stored** — streaks, aggregates, and schedule eligibility derived at query time, not stored redundantly (unless a future ADR justifies caching).
4. **Server-side schedule filtering** — the backend evaluates habit schedules and returns only habits relevant to a given date. The frontend does not implement scheduling logic. See [ADR-0004](adr/0004-habit-scheduling-model.md).
5. **Hard delete for now** — habits are permanently deleted. Soft delete/archiving will be introduced by a future story.

## Auth Note for ABCAA-18

Auth (login/register) is not part of ABCAA-18. During development, the backend should use a development-only middleware that injects a fixed user ID, so habit CRUD can be built and tested without a real auth flow. This middleware must be disabled in production configuration.
