# Backend Engineer - Technical Requirements

**Project:** HabitTracker
**Stack:** .NET 10 / C# 13 / EF Core / React 19 (frontend, for context)
**Role level:** Mid-to-Senior (3-7 years professional experience)
**Reports to:** Lead Architect

---

## Role Summary

Build and maintain the HabitTracker backend: a .NET 10 REST API serving a React 19 frontend. The backend owns the habit domain model, auth, data persistence, and all server-side business logic. This is a greenfield build — the engineer will shape foundational patterns that the codebase follows long-term.

---

## Required Technical Skills

### Core Language & Runtime

- **C# 13 / .NET 10** — fluent with modern C# features (primary constructors, collection expressions, pattern matching, records, nullable reference types)
- Comfortable working in a **Minimal API** or **Controller-based** project structure (we will pick one and stay consistent)
- Understanding of .NET dependency injection, middleware pipeline, and configuration system

### Data Access & Persistence

- **Entity Framework Core** — code-first migrations, query optimization, change tracking, owned types, value conversions
- Relational database design with **SQL Server or PostgreSQL** — schema design, indexing strategies, query plans
- Ability to write raw SQL when EF-generated queries are insufficient

### API Design

- RESTful API design — resource naming, HTTP semantics, status codes, pagination, filtering
- **OpenAPI/Swagger** — writing and maintaining contract-first API specs; the API contract is the source of truth for frontend integration
- API versioning (URL-path based: `/api/v1/...`)
- Request validation (FluentValidation or equivalent)

### Authentication & Authorization

- **JWT-based authentication** — token issuance, refresh flows, claims-based authorization
- Understanding of single-tenant-per-user data isolation — enforcing data boundaries at the query layer, not just the UI
- Familiarity with ASP.NET Core Identity or similar auth frameworks

### Architecture & Patterns

- **Clean architecture or vertical-slice architecture** — understanding trade-offs, ability to implement either
- CQRS awareness (even if not fully adopted) — separating read/write paths where it adds clarity
- Domain modeling — translating business rules into code (e.g., habit schedules, streak calculation, timezone-aware due dates)
- Background job processing (e.g., Hangfire, Quartz.NET) for tasks like reminder scheduling

### Testing

- Unit testing with **xUnit** or NUnit
- Integration testing against a real database (not mocked) — test containers or equivalent
- Familiarity with testing patterns for ASP.NET Core (WebApplicationFactory, test server)

### DevOps & Tooling

- Git workflow — feature branches, rebasing, meaningful commit messages
- CI/CD awareness — GitHub Actions or Azure DevOps pipelines
- Docker basics — writing Dockerfiles for .NET apps, docker-compose for local dev
- Logging and observability — structured logging (Serilog or equivalent), health checks

---

## Preferred (Not Required) Skills

- Cloud hosting experience (Azure App Service, Azure Container Apps, or AWS equivalents)
- Message queuing (RabbitMQ, Azure Service Bus) for event-driven patterns
- Caching strategies (Redis, in-memory)
- Performance profiling (.NET diagnostics tools, BenchmarkDotNet)
- Prior experience with habit/scheduling/calendar domains (timezone handling, recurrence rules)
- Experience working in an AI-assisted development workflow (GitHub Copilot, Claude Code, or similar)

---

## Domain Knowledge Expectations

The engineer does not need prior habit-tracking domain experience, but must be able to:

- Model a **Habit** entity with configurable schedules (daily, weekly, custom cadence)
- Model a **HabitEntry** as a completion event tied to a specific date/time
- Understand that **Streaks** should be computed/derived rather than stored redundantly where possible
- Handle **timezone-aware due dates** correctly (habits due "today" depend on user's timezone)
- Reason about **race conditions** in concurrent completion submissions

---

## Experience Level

| Aspect | Minimum | Ideal |
|---|---|---|
| Professional C#/.NET experience | 3 years | 5+ years |
| .NET 6+ (modern .NET, not Framework) | 1 year | 3+ years |
| EF Core in production | 1 year | 2+ years |
| REST API design & delivery | 2 years | 4+ years |
| Relational DB design | 2 years | 3+ years |

---

## Compensation Framework

Compensation should reflect the mid-to-senior level and the greenfield nature of the role (higher impact = higher band).

| Component | Notes |
|---|---|
| Base salary | Benchmarked to market median for .NET backend engineers at the target experience level and geography |
| Equity / profit share | Consider if applicable to the project's structure |
| Benefits | Standard for the hiring entity |
| Review cadence | 6-month initial review, annual thereafter |

Specific salary ranges should be set by the hiring manager based on geography, market data, and budget. This document defines the technical bar, not the number.

---

## Interview Assessment Areas

To validate the above requirements, assess candidates on:

1. **Live coding** — Build a small API endpoint with EF Core; evaluate C# fluency, API design instincts, and data modeling
2. **System design** — Walk through how they'd design the habit completion + streak calculation flow; evaluate architectural thinking and edge case awareness (timezones, concurrency)
3. **Code review** — Review a prepared PR with subtle issues (N+1 query, missing auth check, incorrect timezone handling); evaluate attention to detail and communication
4. **Technical discussion** — Discuss trade-offs of clean vs. vertical-slice architecture, when to use CQRS, how they approach database migrations in production

---

## How This Spec Is Used

- **Recruiting materials**: Job postings should be derived from the Required Technical Skills and Experience Level sections
- **Screening**: Resume/portfolio screening should check for .NET 6+ (modern .NET) experience specifically, not just .NET Framework
- **Interview scorecards**: Map to the Interview Assessment Areas above
- **Onboarding**: Once hired, the engineer should review the system design doc and API contract in `/docs/architecture/` before writing code

---

*Last updated: 2026-07-29*
*Author: Lead Architect Agent*
*Triggered by: ABCAA-8 (parent: ABCAA-6 Hire a backend engineer)*
