# TASK-007 — Add in-process trade lock

## Status

```text
NOT_STARTED
```

## Objective

Serialize trade execution in one Node.js process.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-006` must be complete.

## In scope

- Implement minimal mutex or promise queue.
- Wrap the full trade critical section.
- Add concurrency and release-after-failure tests.

## Expected files

- `apps/backend/src/app/market/infrastructure/concurrency/**`
- `apps/backend/src/app/market/application/use-cases/execute-trade.use-case.ts`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Two same-version concurrent trades cannot both commit.
- [ ] Lock is released on success and failure.
- [ ] No lost updates occur.

## Validation commands

```bash
pnpm nx test backend
```
```bash
pnpm nx typecheck backend
```

## Out of scope

- Distributed locking

## Completion report

```text
Task: TASK-007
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
