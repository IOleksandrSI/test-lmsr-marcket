# TASK-015 — Validate full local flow

## Status

```text
NOT_STARTED
```

## Objective

Verify backend, generated client, and frontend work together.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-014` must be complete.

## In scope

- Initial load.
- Quote and execute 10 YES.
- Quote NO.
- Stale quote.
- Insufficient collateral.
- Reload and backend restart behavior.

## Expected files

- `Only fixes required for approved integration behavior`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] All listed flows work locally.
- [ ] No contract mismatch exists.
- [ ] No new features are introduced.

## Validation commands

```bash
pnpm generate:openapi
```
```bash
pnpm generate:api
```
```bash
pnpm dev
```

## Out of scope

- Feature expansion

## Completion report

```text
Task: TASK-015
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
