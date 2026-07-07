# TASK-005 — Implement in-memory repositories

## Status

```text
NOT_STARTED
```

## Objective

Provide deterministic in-memory persistence with safe copy semantics.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-004` must be complete.

## In scope

- Initial market state.
- Initial portfolio state.
- Read and save behavior.
- Protection from mutable reference leakage.

## Expected files

- `apps/backend/src/app/market/infrastructure/repositories/**`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Restart initializes approved defaults.
- [ ] Saved state is retrievable.
- [ ] Callers cannot mutate internal state by reference.

## Validation commands

```bash
pnpm nx test backend
```
```bash
pnpm nx typecheck backend
```

## Out of scope

- HTTP
- Database persistence

## Completion report

```text
Task: TASK-005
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
