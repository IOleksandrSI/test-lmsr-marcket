# TASK-004 — Implement domain model

## Status

```text
NOT_STARTED
```

## Objective

Implement approved aggregates, value objects, errors, and repository contracts.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-003` must be complete.

## In scope

- Market aggregate.
- Portfolio aggregate.
- Outcome, Shares, Collateral, MarketVersion.
- Domain errors.
- MarketRepository and PortfolioRepository contracts.

## Expected files

- `apps/backend/src/app/market/domain/entities/**`
- `apps/backend/src/app/market/domain/value-objects/**`
- `apps/backend/src/app/market/domain/repositories/**`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Aggregate invariants are enforced.
- [ ] Payout fields equal holdings.
- [ ] No history or cost-basis model is introduced.

## Validation commands

```bash
pnpm nx test backend
```
```bash
pnpm nx typecheck backend
```

## Out of scope

- Repository implementations
- Controllers
- Swagger

## Completion report

```text
Task: TASK-004
Status:
Files changed:
Behavior implemented:
Tests added or updated:
Validation run:
Validation result:
Assumptions:
Known issues:
Out-of-scope changes:
```
