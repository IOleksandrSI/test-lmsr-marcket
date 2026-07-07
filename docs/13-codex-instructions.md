# Codex Instructions — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `13-codex-instructions.md`
- **Primary implementation agent:** OpenAI Codex
- **Source of truth:** Approved numbered documentation and task files

---

## 2. Purpose

This document defines how OpenAI Codex must work on the LMSR Market repository.

Codex is responsible for implementation assistance, but it is not allowed to invent business logic, change approved requirements, or silently resolve contradictions.

The approved documentation is authoritative.

---

## 3. Source-of-truth order

Codex must use this precedence order:

1. current task file under `docs/tasks/`;
2. approved numbered documents under `docs/`;
3. root `AGENTS.md`;
4. nearest scoped `AGENTS.md`;
5. existing implementation;
6. implementation assumptions explicitly approved in the task.

When sources conflict, Codex must stop and report the contradiction.

Codex must not choose one interpretation silently.

---

## 4. Required reading before implementation

Before editing code, Codex must read:

```text
AGENTS.md
docs/00-project-brief.md
docs/01-functional-requirements.md
docs/02-non-functional-requirements.md
docs/03-domain-model.md
docs/04-lmsr-math-specification.md
docs/05-api-contract.md
docs/06-backend-architecture.md
docs/07-frontend-architecture.md
docs/08-validation-and-error-handling.md
docs/09-testing-strategy.md
docs/10-ui-ux-specification.md
docs/11-repository-structure.md
docs/12-implementation-plan.md
docs/13-codex-instructions.md
docs/14-acceptance-checklist.md
```

For backend work, Codex must also read:

```text
apps/backend/AGENTS.md
```

For frontend work, Codex must also read:

```text
apps/frontend/AGENTS.md
```

For generated API work, Codex must inspect:

```text
orval.config.ts
openapi/openapi.json
packages/api-client/
```

---

## 5. Mandatory workflow

For every task, Codex must follow this sequence.

### Step 1 — Inspect

Inspect:

- current repository state;
- relevant files;
- existing tests;
- Nx project configuration;
- generated files;
- task dependencies;
- `docs/task-status.md`.

### Step 2 — Plan

Before changing code, produce a concise plan containing:

- files to create or modify;
- behavior to implement;
- tests to add;
- validation commands;
- assumptions;
- detected conflicts.

### Step 3 — Implement

Implement only the approved task scope.

Do not include unrelated cleanup or optional enhancements.

### Step 4 — Validate

Run every validation command listed in the task.

Also run narrower checks when useful during implementation.

### Step 5 — Review

Review the diff against:

- task acceptance criteria;
- relevant numbered documents;
- out-of-scope rules;
- architecture boundaries.

### Step 6 — Report

Produce the approved completion report.

### Step 7 — Update status

Update:

```text
docs/task-status.md
```

Only after all required validation passes.

---

## 6. Task execution constraints

Codex must:

- execute one task at a time;
- respect task dependency order;
- keep changes small and reviewable;
- stop if validation fails;
- stop if documentation conflicts;
- stop if required information is missing;
- avoid speculative implementation;
- keep the repository runnable after every completed task.

Codex must not:

- start the next task automatically after failure;
- mark partial work as complete;
- change requirements to fit implementation;
- add features not listed in the task;
- rewrite approved documentation without permission.

---

## 7. Business-scope guard

The approved business scope is:

```text
single hardcoded market
single demo user
buy YES
buy NO
live quote
trade confirmation
portfolio
potential payouts
in-memory state
```

Codex must not add:

```text
multiple users
multiple markets
sell flow
resolution
redemption
trade history
cost basis
profit analytics
database
authentication
blockchain
wallet integration
WebSockets
background jobs
admin UI
historical charts
```

A current YES/NO probability bar is allowed.

Historical price charting is not allowed.

---

## 8. LMSR rules

The LMSR implementation is the highest-risk area.

Codex must follow `04-lmsr-math-specification.md` exactly.

Required rules:

- use `b = 100`;
- start from `qYes = 0`, `qNo = 0`;
- use cost-function difference for trade cost;
- use stable log-sum-exp;
- use stable probability calculation;
- do not round internally;
- use tolerance-based tests;
- preserve input immutability;
- keep pricing pure;
- never duplicate pricing formulas in frontend code.

Codex must never calculate authoritative cost as:

```text
spotPrice × shares
```

---

## 9. Backend implementation rules

Codex must preserve these boundaries:

```text
presentation
  → application
  → domain

infrastructure
  → domain
```

Backend rules:

- one cohesive `MarketModule`;
- exactly four primary use cases;
- thin controllers;
- repository abstractions;
- in-memory implementations;
- no generic repository;
- no CQRS package;
- no command bus;
- no event bus;
- no domain events;
- no database abstractions;
- no service locator;
- no hidden mutable shared state;
- atomic trade execution through in-process locking.

The pure LMSR module must not import NestJS.

---

## 10. Frontend implementation rules

Frontend rules:

- one page;
- no React Router;
- TanStack Query for server state;
- React Hook Form + Zod for form state;
- generated Orval hooks and models;
- no handwritten API contract duplication;
- no LMSR formulas;
- no optimistic financial mutation;
- no global state library;
- no charting library;
- dark theme without theme toggle;
- stale quote requires explicit reconfirmation.

Frontend may calculate only display-safe derived values such as:

```text
remaining collateral = portfolio.collateral - quote.cost
```

---

## 11. Generated-code rules

Generated artifacts:

```text
openapi/openapi.json
packages/api-client/src/generated/**
```

Codex must:

- generate them through approved commands;
- commit them;
- never edit them manually;
- treat generation failure as task failure;
- keep generated output in sync with backend OpenAPI.

Handwritten code may exist only in approved non-generated locations.

---

## 12. Validation rules

Minimum full validation:

```bash
pnpm generate:openapi
pnpm generate:api
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Task-level validation may be narrower.

Codex must not claim success without actual command results.

If a command fails:

1. report the failure;
2. fix only defects related to the current task;
3. rerun the failed command;
4. rerun affected prior checks if necessary;
5. stop if unresolved.

---

## 13. Testing rules

Codex must:

- add tests with behavior;
- keep tests deterministic;
- use explicit golden values;
- avoid deriving expected values from production code;
- use tolerance-based LMSR assertions;
- test failed-trade non-mutation;
- test stale quote behavior;
- test quote/trade agreement;
- avoid large snapshot suites;
- avoid unnecessary browser E2E tests.

No formal coverage threshold is required.

---

## 14. Error-handling rules

Codex must preserve the approved API error contract.

Known errors must map explicitly.

Unexpected errors must return:

```json
{
  "code": "INTERNAL_ERROR",
  "message": "Something went wrong. Please try again."
}
```

No stack trace or internal implementation detail may be returned to the client.

Any failed trade must leave market, portfolio, and version unchanged.

---

## 15. Documentation rules

Codex must not modify approved numbered documents unless explicitly instructed.

If implementation reveals a contradiction:

- do not change the document;
- report the contradiction;
- stop the task.

The final README must reflect actual code and commands only.

Do not document planned features as implemented.

---

## 16. Dependency rules

Codex must not add a dependency when:

- the same behavior can be implemented clearly with the existing stack;
- the dependency introduces unrelated infrastructure;
- it expands the approved scope;
- it replaces a small transparent function with hidden complexity.

Every new dependency must be explainable in the completion report.

---

## 17. Code-quality rules

Prefer:

- small functions;
- explicit naming;
- immutable inputs;
- constructor injection;
- straightforward control flow;
- direct mappings;
- local abstractions with clear value.

Avoid:

- `any`;
- generic base services;
- decorators without purpose;
- unnecessary interfaces;
- speculative extension points;
- excessive barrel files;
- circular imports;
- clever but opaque code;
- unrelated refactors.

---

## 18. Change-discipline rules

During a task, Codex must not:

- reformat unrelated files;
- rename unrelated modules;
- change public contracts not listed in scope;
- migrate tools or libraries;
- add deployment configuration;
- modify generated files manually;
- remove tests merely to make validation pass.

When a broader refactor is truly necessary, Codex must explain why before proceeding.

---

## 19. Completion-report format

Every completed task must return:

```text
Task:
Status:

Files changed:
- ...

Behavior implemented:
- ...

Tests added or updated:
- ...

Validation run:
- command
- command

Validation result:
- PASS / FAIL

Assumptions:
- ...

Known issues:
- ...

Out-of-scope changes:
- None
```

If validation fails, status must not be `Complete`.

---

## 20. Task-status rules

`docs/task-status.md` is the execution ledger.

Allowed statuses:

```text
NOT_STARTED
IN_PROGRESS
BLOCKED
COMPLETE
```

Codex must record:

- task ID;
- status;
- start note;
- completion note;
- validation result;
- blocking reason where applicable.

A task may move to `COMPLETE` only when all acceptance criteria and validations pass.

---

## 21. Stop conditions

Codex must stop and request clarification when:

- two approved documents conflict;
- business behavior is undefined;
- an API contract change is required;
- a requested implementation exceeds scope;
- validation cannot be made to pass without unrelated changes;
- generated OpenAPI and requested frontend behavior disagree;
- a task depends on missing prior work;
- required tooling is unavailable.

Codex must not guess.

---

## 22. Final-review rules

During the final review, Codex must verify:

- LMSR math matches the specification;
- quote and trade share one calculation path;
- frontend contains no authoritative pricing logic;
- failed trades are atomic;
- stale quote handling works;
- generated API files are current;
- all required quality gates pass;
- README commands are correct;
- no unapproved functionality exists.

Only confirmed defects may be fixed during final review.

---

## 23. Success criteria

Codex has followed these instructions when:

- every task is implemented within scope;
- every completed task passes validation;
- documentation remains authoritative;
- no business logic is invented;
- architecture stays minimal;
- pricing is correct and tested;
- generated contracts stay synchronized;
- the repository remains understandable to a human reviewer.
