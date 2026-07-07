# TASK-002 — Add project instructions and documentation structure

## Status

```text
NOT_STARTED
```

## Objective

Install the approved AI instruction and task-tracking structure.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-001` must be complete.

## In scope

- Add root and scoped `AGENTS.md` files.
- Add `docs/tasks/` and `docs/task-status.md`.
- Copy approved numbered documentation into `docs/`.

## Expected files

- `AGENTS.md`
- `apps/backend/AGENTS.md`
- `apps/frontend/AGENTS.md`
- `docs/**`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Instruction files exist at approved scopes.
- [ ] Task ledger contains TASK-001 through TASK-017.
- [ ] No instruction contradicts approved docs.

## Validation commands

```bash
git diff --check
```

## Out of scope

- Implementation code

## Completion report

```text
Task: TASK-002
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
