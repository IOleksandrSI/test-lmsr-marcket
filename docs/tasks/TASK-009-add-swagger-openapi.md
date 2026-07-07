# TASK-009 — Add Swagger and OpenAPI generation

## Status

```text
NOT_STARTED
```

## Objective

Document the API and generate deterministic OpenAPI JSON.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-008` must be complete.

## In scope

- Swagger UI at `/api/docs`.
- Operation metadata and examples.
- Known error schemas.
- Non-listening generation script.

## Expected files

- `apps/backend/src/openapi.ts`
- `apps/backend/src/main.ts`
- `apps/backend/src/app/market/presentation/dto/**`
- `openapi/openapi.json`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Swagger UI works.
- [ ] OpenAPI contains all four endpoints and schemas.
- [ ] `pnpm generate:openapi` exits successfully.

## Validation commands

```bash
pnpm generate:openapi
```

## Out of scope

- Orval generation

## Completion report

```text
Task: TASK-009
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
