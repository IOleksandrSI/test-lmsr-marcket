# TASK-014 — Implement confirmation and trade execution

## Status

```text
NOT_STARTED
```

## Objective

Complete the confirm-and-execute trade flow.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-013` must be complete.

## In scope

- Confirmation dialog.
- Trade mutation.
- Market version submission.
- Success toast.
- Stale quote handling.
- Query invalidation and input reset.

## Expected files

- `apps/frontend/src/features/trade/**`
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

- [ ] Dialog displays approved fields.
- [ ] Duplicate submissions are prevented.
- [ ] Stale quote requires reconfirmation.
- [ ] Successful trade refreshes market and portfolio.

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
```bash
pnpm nx build frontend
```

## Out of scope

- New business features

## Completion report

```text
Task: TASK-014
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
