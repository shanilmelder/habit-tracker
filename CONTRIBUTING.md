# Contributing to HabitTracker

## Branching

All work happens on short-lived branches off `main`:

- **Features**: `feature/<short-description>`
- **Bug fixes**: `bug-fix/<short-description>`

Use lowercase kebab-case. Keep names short (3-5 words).

## Before You Start

1. Check that the task has a technical plan from the Lead Architect.
2. For any endpoint work, confirm the API contract in `docs/architecture/openapi.yaml` covers your change. If not, request a contract update before implementing.

## Pull Requests

1. Open a PR targeting `main`.
2. Add **Lead Architect** and **QA** as reviewers.
3. Include in the PR body: summary, issue link, and test plan.
4. All CI checks must pass before requesting review.

## Merge Policy

- PRs require approval from both Lead Architect and QA.
- Lead Architect performs the squash merge.
- Branch is deleted after merge.

## Code Standards

- **Backend**: .NET 10, C# with nullable reference types enabled, EF Core for data access.
- **Frontend**: React 19, TypeScript strict mode, functional components with hooks.
- Follow existing patterns in the codebase. When in doubt, ask the Lead Architect.

## Architecture Documents

All architectural decisions live in `docs/architecture/`:

- `system-design.md` — high-level architecture
- `data-model.md` — entity definitions and relationships
- `openapi.yaml` — API contract (source of truth for frontend/backend integration)
- `adr/` — Architecture Decision Records
