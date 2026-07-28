# Backend Engineer (.NET) — Interview Scorecard

**Candidate:** ___________________
**Date:** ___________________
**Interviewer:** ___________________

---

## 1. Live Coding (45 min)

*Task: Build a small API endpoint with EF Core (e.g., CRUD for a habit resource)*

| Criterion | 1 (Weak) | 2 (Below) | 3 (Meets) | 4 (Exceeds) | Score |
|---|---|---|---|---|---|
| C# fluency | Syntax errors, unfamiliar with modern features | Works but uses outdated patterns | Uses records, pattern matching, nullable types naturally | Elegant code leveraging latest C# features | ___ |
| API design instincts | Poor resource naming, wrong HTTP methods | Correct but inconsistent | Clean RESTful design, proper status codes | Adds pagination, validation, error handling unprompted | ___ |
| EF Core usage | Cannot set up DbContext | Basic setup, no optimization awareness | Proper entity config, migrations, eager/lazy loading awareness | Discusses query optimization, knows when to drop to raw SQL | ___ |
| Data modeling | Flat, no relationships | Basic relationships but missing constraints | Well-normalized, proper keys and constraints | Models edge cases (soft delete, audit fields, value objects) | ___ |

**Section score:** ___ / 16
**Notes:** ___________________

---

## 2. System Design (30 min)

*Prompt: Design the habit completion + streak calculation flow*

| Criterion | 1 (Weak) | 2 (Below) | 3 (Meets) | 4 (Exceeds) | Score |
|---|---|---|---|---|---|
| Architecture clarity | No clear separation of concerns | Some structure but muddled | Clean layers/slices, clear data flow | Discusses trade-offs between approaches proactively | ___ |
| Timezone handling | Ignores timezones | Acknowledges but no solution | Stores UTC, converts at API boundary per user timezone | Handles DST transitions, date-line edge cases | ___ |
| Streak computation | Stored redundantly with no rationale | Basic but fragile approach | Derived/computed, handles gaps correctly | Considers performance at scale, caching strategy | ___ |
| Concurrency awareness | No mention | Acknowledges the problem | Proposes optimistic concurrency or idempotency | Discusses specific EF Core concurrency tokens or DB-level solutions | ___ |
| Edge cases | None identified | One or two | Several (missed days, schedule changes, timezone shifts) | Comprehensive, asks clarifying questions | ___ |

**Section score:** ___ / 20
**Notes:** ___________________

---

## 3. Code Review (30 min)

*Task: Review a prepared PR with planted issues (N+1 query, missing auth check, incorrect timezone handling)*

| Criterion | 1 (Weak) | 2 (Below) | 3 (Meets) | 4 (Exceeds) | Score |
|---|---|---|---|---|---|
| Bug detection | Misses critical issues | Catches 1 of 3 planted issues | Catches 2-3 planted issues | Catches all planted issues plus unplanted ones | ___ |
| Communication quality | Vague or harsh | Identifies but doesn't explain | Clear, constructive feedback with fix suggestions | Explains the *why*, links to patterns or docs | ___ |
| Security awareness | Misses auth/data isolation issues | Notes something feels off | Identifies missing auth check, suggests fix | Connects to broader security model (data isolation, JWT claims) | ___ |
| Performance awareness | Misses N+1 and query issues | Notices something is slow | Identifies N+1, suggests Include/projection | Discusses query plan impact, suggests benchmarking | ___ |

**Section score:** ___ / 16
**Notes:** ___________________

---

## 4. Technical Discussion (30 min)

| Criterion | 1 (Weak) | 2 (Below) | 3 (Meets) | 4 (Exceeds) | Score |
|---|---|---|---|---|---|
| Architecture trade-offs | Cannot articulate differences | Knows names but not trade-offs | Clearly explains when to use clean vs. vertical-slice | Has experience with both, can recommend based on project context | ___ |
| CQRS understanding | Never heard of it | Textbook definition only | Understands when it adds value vs. overhead | Has implemented or evaluated it in production | ___ |
| Migration strategy | No production migration experience | Has run migrations but no rollback plan | Plans forward + rollback, tests migrations in staging | Discusses zero-downtime migrations, data backfill strategies | ___ |
| Communication & collaboration | Difficulty explaining concepts | Explains but only when prompted | Clear explanations, asks good questions | Adjusts depth to audience, thinks in terms of team impact | ___ |

**Section score:** ___ / 16
**Notes:** ___________________

---

## Summary

| Section | Score | Max |
|---|---|---|
| Live Coding | ___ | 16 |
| System Design | ___ | 20 |
| Code Review | ___ | 16 |
| Technical Discussion | ___ | 16 |
| **Total** | ___ | **68** |

### Thresholds

- **Strong hire:** 52+ (75%+)
- **Hire:** 41-51 (60-74%)
- **Borderline:** 34-40 (50-59%) — discuss with team
- **No hire:** Below 34 (< 50%)

### Overall Recommendation

- [ ] Strong hire
- [ ] Hire
- [ ] Borderline — needs discussion
- [ ] No hire

**Rationale:** ___________________

---

*Derived from: [backend-engineer-technical-requirements.md](backend-engineer-technical-requirements.md)*
*Prepared by: Product Owner*
