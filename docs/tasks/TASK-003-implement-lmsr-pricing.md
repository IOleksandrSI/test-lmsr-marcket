# TASK-003 — Implement LMSR pricing module

## Status

```text
NOT_STARTED
```

## Objective

Implement pure, stable, unit-tested LMSR pricing.

## Required reading

- `AGENTS.md`
- `docs/12-implementation-plan.md`
- `docs/13-codex-instructions.md`
- Relevant numbered documents for this task
- Nearest scoped `AGENTS.md`

## Dependencies

- `TASK-002` must be complete.

## In scope

- Stable log-sum-exp cost function.
- Stable YES/NO prices.
- YES and NO quote calculation.
- Average price, price impact, and resulting YES price.
- Approved input validation.
- Golden and symmetry tests.

## Expected files

- `apps/backend/src/app/market/domain/pricing/**`
- `apps/backend/src/app/market/domain/errors/**`

## Implementation rules

- Inspect the repository before editing.
- Produce a short plan before implementation.
- Implement only this task.
- Do not modify approved numbered documentation.
- Stop and report contradictions.
- Do not add unapproved dependencies or business behavior.
- Keep the repository valid after completion.

## Acceptance criteria

- [ ] Golden vector matches approved values.
- [ ] Initial prices are 0.5/0.5.
- [ ] Probability invariant holds.
- [ ] Inputs are not mutated.
- [ ] Large approved quantities remain finite.

## Validation commands

```bash
pnpm nx test backend --testPathPattern=lmsr
```
```bash
pnpm nx typecheck backend
```

## Out of scope

- NestJS providers
- Repositories
- HTTP

## Completion report

```text
Task: TASK-003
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
