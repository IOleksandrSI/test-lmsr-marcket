# TASK-011 — Add frontend shell and providers

## Status

```text
NOT_STARTED
```

## Objective

Create the application shell, runtime providers, dark theme, and shared utilities.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-010` must be complete.

## In scope

- TanStack Query provider.
- Toast provider.
- Axios/base URL configuration.
- Dark theme.
- Formatting helpers.
- Loading and error cards.

## Expected files

- `apps/frontend/src/app/**`
- `apps/frontend/src/shared/**`
- `apps/frontend/src/main.tsx`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Application starts.
- [ ] Providers are wired once.
- [ ] No router or global state library is introduced.

## Validation commands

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

- Market, portfolio, and trade features

## Completion report

```text
Task: TASK-011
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
