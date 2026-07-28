# ADR-0001: Development Workflow

## Status

Accepted

## Context

HabitTracker is developed by multiple agents (Product Owner, Lead Architect, Frontend Engineer, Backend Engineer, QA) working in parallel. We need a consistent workflow that:

- Prevents unreviewed code from reaching `main`
- Ensures architectural coherence across frontend and backend
- Provides a clear handoff protocol between roles
- Keeps `main` in a releasable state at all times

## Decision

Adopt a trunk-based development workflow with short-lived feature/bug-fix branches and mandatory dual review (Lead Architect + QA) before merge.

Key choices:

1. **Branching**: `feature/*` and `bug-fix/*` branches off `main`. No long-lived development branches.
2. **Contract-first**: API contracts are defined in `openapi.yaml` before implementation begins. Frontend and backend build against the contract independently.
3. **Dual review gate**: Every PR requires approval from both Lead Architect (architecture/code quality) and QA (test coverage/correctness) before merge.
4. **Squash merge**: PRs are squash-merged to keep `main` history clean and bisectable.
5. **Lead Architect merges**: Only Lead Architect performs the merge after both approvals are in.

## Consequences

**Positive:**
- No code reaches `main` without architectural and quality review.
- Contract-first approach prevents frontend/backend drift.
- Clean commit history on `main`.

**Negative:**
- Dual review requirement may slow throughput when reviewers are busy.
- Lead Architect becomes a merge bottleneck — mitigated by keeping PRs small and focused.

**Risks:**
- If the API contract is not kept in sync, it becomes a source of confusion rather than truth. Mitigation: Lead Architect owns contract updates and reviews all contract-touching PRs.
