# TASK-006 — Implement application use cases

## Status

```text
NOT_STARTED
```

## Objective

Implement the four approved application use cases.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-005` must be complete.

## In scope

- GetMarketUseCase.
- GetPortfolioUseCase.
- GetQuoteUseCase.
- ExecuteTradeUseCase without final lock integration.
- Quote/trade agreement.
- Atomic staged mutation.

## Expected files

- `apps/backend/src/app/market/application/**`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Quote does not mutate state.
- [ ] Trade updates market and portfolio consistently.
- [ ] Stale version and insufficient collateral are rejected without mutation.

## Validation commands

```bash
pnpm nx test backend
```
```bash
pnpm nx typecheck backend
```

## Out of scope

- Controllers
- Swagger
- Frontend

## Completion report

```text
Task: TASK-006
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
