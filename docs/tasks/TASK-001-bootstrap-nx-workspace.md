# TASK-001 — Bootstrap Nx workspace

## Status

```text
NOT_STARTED
```

## Objective

Create the approved Nx integrated monorepo and baseline projects.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

None.

## In scope

- Initialize Nx with pnpm.
- Create `apps/backend` using NestJS and Express.
- Create `apps/frontend` using React and Vite.
- Create `packages/api-client`.
- Enable strict TypeScript.
- Add root scripts and `.env.example`.

## Expected files

- `package.json`
- `pnpm-workspace.yaml`
- `nx.json`
- `tsconfig.base.json`
- `apps/backend/**`
- `apps/frontend/**`
- `packages/api-client/**`
- `.env.example`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] All three Nx projects are recognized.
- [ ] Backend, frontend, and API client build successfully.
- [ ] Root scripts exist for dev, lint, test, typecheck, build, OpenAPI generation, and API generation.

## Validation commands

```bash
pnpm install
```
```bash
pnpm lint
```
```bash
pnpm typecheck
```
```bash
pnpm build
```

## Out of scope

- Business logic
- API endpoints
- UI features

## Completion report

```text
Task: TASK-001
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
