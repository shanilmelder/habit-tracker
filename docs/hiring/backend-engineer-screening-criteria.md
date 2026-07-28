# Backend Engineer (.NET) — Screening Criteria

## Resume Screening Checklist

### Must-Have (reject if absent)

- [ ] Professional C#/.NET experience (3+ years)
- [ ] Experience with modern .NET (6, 7, 8, 9, or 10) — not only .NET Framework
- [ ] Evidence of REST API work (built, maintained, or owned APIs)
- [ ] Relational database experience (SQL Server, PostgreSQL, or similar)

### Strong Signals (weight heavily)

- [ ] EF Core mentioned specifically (not just "Entity Framework")
- [ ] Mentions API-first, contract-first, or OpenAPI/Swagger
- [ ] Shows progression from junior to mid/senior roles
- [ ] Has worked on greenfield projects (not just maintenance)
- [ ] Mentions testing practices (unit, integration, or TDD)

### Bonus Signals

- [ ] Cloud deployment experience (Azure, AWS)
- [ ] Docker/containerization experience
- [ ] Scheduling, calendar, or timezone-related domain work
- [ ] Open-source contributions in .NET ecosystem
- [ ] CI/CD pipeline setup or maintenance

### Red Flags

- Only .NET Framework (4.x) experience with no modern .NET
- No evidence of backend/API work (frontend-only or full-stack with thin backend)
- Job history shows only short stints (< 1 year) without explanation
- Resume lists technologies without evidence of depth

## Phone Screen Questions (15-20 minutes)

1. Walk me through a recent .NET project. What was the architecture? What would you change?
2. Have you used EF Core code-first migrations in production? What challenges did you hit?
3. How do you approach API versioning? What's your preference and why?
4. Describe a time you had to optimize a slow database query. What was the issue and fix?
5. How familiar are you with JWT auth flows? Have you implemented one from scratch?

### Scoring

- **Pass** — Answers show hands-on depth with modern .NET, can discuss trade-offs, not just listing technologies
- **Borderline** — Has the experience but answers are surface-level; proceed to technical round for validation
- **Fail** — Cannot demonstrate modern .NET experience or gives only textbook answers with no practical depth

## Technical Assessment Routing

Candidates who pass screening proceed to the four-stage technical interview defined in [backend-engineer-technical-requirements.md](backend-engineer-technical-requirements.md#interview-assessment-areas):

1. Live coding (API endpoint + EF Core)
2. System design (habit completion + streaks)
3. Code review (prepared PR)
4. Technical discussion (architecture trade-offs)

---

*Derived from: [backend-engineer-technical-requirements.md](backend-engineer-technical-requirements.md)*
*Prepared by: Product Owner*
