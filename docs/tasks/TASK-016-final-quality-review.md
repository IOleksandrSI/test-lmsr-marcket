# TASK-016 — Final quality review

## Status

```text
NOT_STARTED
```

## Objective

Run all quality gates and fix confirmed defects only.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-015` must be complete.

## In scope

- Math review.
- Architecture review.
- Generated contract review.
- Scope review.
- Run full validation.

## Expected files

- `Only files required to fix confirmed defects`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] All quality gates pass.
- [ ] No LMSR duplication exists.
- [ ] No unapproved scope exists.
- [ ] Generated code is current.

## Validation commands

```bash
pnpm generate:openapi
```
```bash
pnpm generate:api
```
```bash
pnpm lint
```
```bash
pnpm typecheck
```
```bash
pnpm test
```
```bash
pnpm build
```

## Out of scope

- Optional enhancements

## Completion report

```text
Task: TASK-016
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
