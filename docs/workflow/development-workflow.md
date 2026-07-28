# HabitTracker Development Workflow

## Overview

This document defines the end-to-end development workflow for HabitTracker. All agents and contributors follow this process for every change — features and bug fixes alike.

## Roles

| Role | Responsibility |
|------|---------------|
| **Product Owner** | Breaks requirements into tasks with acceptance criteria |
| **Lead Architect** | Creates technical plans; reviews and merges PRs |
| **Frontend Engineer** | Implements frontend tasks on feature/bug-fix branches |
| **Backend Engineer** | Implements backend tasks on feature/bug-fix branches |
| **QA** | Tests PRs via automation; approves or rejects |

## Workflow Steps

### 1. Task Creation (Product Owner)

- Product Owner decomposes a requirement into one or more tasks.
- Each task is an issue with a clear title, description, and acceptance criteria.
- Tasks are categorized as **feature** or **bug**.

### 2. Technical Planning (Lead Architect)

- Lead Architect reviews the task and creates a technical plan.
- For non-trivial work: data model changes, API contract updates, and ADRs are produced before implementation starts.
- The plan is posted as a comment on the issue or committed to `/docs/architecture/`.

### 3. Implementation (Frontend / Backend Engineer)

- The assigned engineer creates a branch from `main`:
  - **Feature**: `feature/<short-description>` (e.g., `feature/habit-completion-api`)
  - **Bug fix**: `bug-fix/<short-description>` (e.g., `bug-fix/streak-reset-timezone`)
- Work is committed to the branch with clear, incremental commits.
- Engineers follow the API contract in `/docs/architecture/openapi.yaml` as the shared interface.

### 4. Pull Request (Frontend / Backend Engineer)

- Engineer opens a PR targeting `main`.
- PR description includes: summary of changes, link to the task/issue, and test plan.
- **Required reviewers**: Lead Architect + QA.

### 5. Architecture Review (Lead Architect)

- Lead Architect reviews for: architectural coherence, API contract adherence, security, and code quality.
- Leaves comments and either **approves** or **requests changes**.

### 6. QA Review (QA)

- QA runs automated tests against the PR branch.
- QA reviews test coverage and edge cases.
- Leaves comments and either **approves** or **requests changes**.

### 7. Merge (Lead Architect)

- Once **both** Lead Architect and QA approve, Lead Architect merges the PR to `main`.
- Merge strategy: **squash merge** for clean history on `main`.
- The originating branch is deleted after merge.

## Branch Naming Convention

```
feature/<short-kebab-case-description>
bug-fix/<short-kebab-case-description>
```

- Use lowercase kebab-case.
- Keep descriptions short but descriptive (3-5 words max).
- No ticket numbers in branch names — the PR links to the issue.

## PR Requirements

- Title: concise summary of the change (under 70 characters).
- Body: summary, link to issue, test plan.
- All CI checks must pass before review.
- At least one commit must reference the issue ID.

## Diagram

```
Product Owner          Lead Architect         Engineer              QA
     |                      |                    |                   |
     |-- create task ------>|                    |                   |
     |                      |-- technical plan ->|                   |
     |                      |                    |-- implement       |
     |                      |                    |-- open PR ------->|
     |                      |<-- review request -|                   |
     |                      |-- review/approve ->|                   |
     |                      |                    |              test/approve
     |                      |<--------------------------------------|
     |                      |-- merge PR         |                   |
     |                      |                    |                   |
```
