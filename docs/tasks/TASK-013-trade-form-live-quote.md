# TASK-013 — Implement trade form and live quote

## Status

```text
NOT_STARTED
```

## Objective

Implement validated, debounced live quote behavior.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-012` must be complete.

## In scope

- YES/NO tabs.
- React Hook Form + Zod.
- Integer input 1–1000.
- 300 ms debounce.
- Generated quote hook.
- Quote summary.
- Insufficient collateral state.

## Expected files

- `apps/frontend/src/features/trade/**`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Invalid values do not request quotes.
- [ ] Old quote is cleared on input change.
- [ ] Cost, average price, impact, and resulting YES probability are shown.
- [ ] Confirm is disabled when balance is insufficient.

## Validation commands

```bash
pnpm nx test frontend
```
```bash
pnpm nx lint frontend
```
```bash
pnpm nx typecheck frontend
```

## Out of scope

- Trade execution

## Completion report

```text
Task: TASK-013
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
