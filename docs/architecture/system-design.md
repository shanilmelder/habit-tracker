# HabitTracker System Design

> **Status**: Placeholder — to be expanded when first feature work begins.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript (strict), TanStack Query |
| Backend | .NET 10 Minimal APIs, EF Core |
| Database | Relational (SQL Server or PostgreSQL — TBD via ADR) |
| Auth | JWT-based, single-tenant per user |
| API Style | REST + JSON, versioned (`/api/v1/...`) |

## High-Level Architecture

```
┌─────────────┐       ┌──────────────────┐       ┌────────────┐
│  React SPA  │──────>│  .NET 10 API     │──────>│  Database   │
│  (Browser)  │<──────│  (REST + JSON)   │<──────│  (Relational)│
└─────────────┘       └──────────────────┘       └────────────┘
                              │
                       JWT Auth Middleware
```

## Component Responsibilities

- **React SPA**: UI rendering, client-side routing, server-state management via TanStack Query.
- **.NET API**: Business logic, data validation, auth enforcement, database access via EF Core.
- **Database**: Persistent storage for habits, entries, users, and derived data.

## Key Design Principles

1. Auth enforcement at the query layer — every database query scopes to the authenticated user.
2. Streaks are computed, not stored redundantly (unless performance requires caching — see future ADR).
3. API contract (`openapi.yaml`) is the single source of truth for frontend/backend integration.
