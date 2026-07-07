# TASK-010 — Configure Orval

## Status

```text
NOT_STARTED
```

## Objective

Generate Axios client, TanStack Query hooks, models, and Zod schemas.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-009` must be complete.

## In scope

- Create Orval config.
- Create Axios mutator.
- Generate code into `packages/api-client/src/generated`.
- Expose package exports.

## Expected files

- `orval.config.ts`
- `packages/api-client/src/mutator/**`
- `packages/api-client/src/generated/**`
- `packages/api-client/src/index.ts`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Generated code is reproducible.
- [ ] Frontend-ready hooks and models exist.
- [ ] No handwritten duplicate contracts are added.

## Validation commands

```bash
pnpm generate:openapi
```
```bash
pnpm generate:api
```
```bash
pnpm nx typecheck api-client
```
```bash
pnpm nx build api-client
```

## Out of scope

- Frontend screens

## Completion report

```text
Task: TASK-010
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
