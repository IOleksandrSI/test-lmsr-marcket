# TASK-012 — Implement market and portfolio panels

## Status

```text
NOT_STARTED
```

## Objective

Render backend market and portfolio state.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-011` must be complete.

## In scope

- Market query.
- Portfolio query.
- Question, status, probabilities.
- Horizontal probability bar.
- Collateral, holdings, payouts.
- Skeleton and retry states.

## Expected files

- `apps/frontend/src/features/market/**`
- `apps/frontend/src/features/portfolio/**`
- `apps/frontend/src/app/app.tsx`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Values come from generated hooks.
- [ ] Probability bar uses backend values.
- [ ] Payouts are not recalculated in frontend.

## Validation commands

```bash
pnpm nx test frontend
```
```bash
pnpm nx typecheck frontend
```

## Out of scope

- Trade form

## Completion report

```text
Task: TASK-012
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
