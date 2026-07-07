# TASK-008 — Implement NestJS API

## Status

```text
NOT_STARTED
```

## Objective

Expose the four approved REST endpoints with validation and safe errors.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-007` must be complete.

## In scope

- Controllers and DTOs.
- Global validation pipe.
- Exception filter.
- CORS and config validation.
- Minimal contract tests.

## Expected files

- `apps/backend/src/app/market/presentation/**`
- `apps/backend/src/main.ts`
- `apps/backend/src/config/**`
- `apps/backend/src/app/app.module.ts`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] All required endpoints work.
- [ ] Validation response shape is normalized.
- [ ] Known errors map to approved HTTP statuses.
- [ ] Unexpected errors return safe 500 responses.

## Validation commands

```bash
pnpm nx test backend
```
```bash
pnpm nx lint backend
```
```bash
pnpm nx typecheck backend
```
```bash
pnpm nx build backend
```

## Out of scope

- OpenAPI file generation
- Frontend

## Completion report

```text
Task: TASK-008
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
