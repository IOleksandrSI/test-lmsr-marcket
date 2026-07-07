# AGENTS.md — LMSR Market

## 1. Project identity

Project:

```text
lmsr-market
```

Purpose:

Build a production-structured but intentionally small LMSR prediction-market application for a technical task.

Primary implementation agent:

```text
OpenAI Codex
```

Delivery model:

```text
documentation-first
task-based
AI-assisted
validation-gated
```

---

## 2. Authoritative documentation

Before changing code, read the relevant approved documentation under `docs/`.

Core documents:

```text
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

The active task file under `docs/tasks/` defines the current implementation scope.

If documentation conflicts, stop and report the conflict.

Do not silently choose an interpretation.

---

## 3. Source-of-truth order

Use this order:

1. active task file;
2. approved numbered docs;
3. this root `AGENTS.md`;
4. nearest scoped `AGENTS.md`;
5. existing implementation.

Existing code does not override approved requirements.

---

## 4. Required workflow

For every task:

1. inspect the repository;
2. read the active task and relevant docs;
3. produce a short implementation plan;
4. identify assumptions and conflicts;
5. implement only the approved scope;
6. run required validation;
7. review the diff;
8. update `docs/task-status.md`;
9. provide a completion report.

Do not continue to the next task if validation fails.

---

## 5. Technology stack

Repository:

```text
Nx integrated monorepo
pnpm
TypeScript strict mode
```

Backend:

```text
NestJS
Express
Swagger / OpenAPI
Jest
in-memory repositories
```

Frontend:

```text
React
Vite
shadcn/ui
TanStack Query
React Hook Form
Zod
Axios
Orval
Vitest
React Testing Library
```

Generated client:

```text
packages/api-client/src/generated
```

---

## 6. Approved repository layout

```text
apps/
  backend/
  frontend/

packages/
  api-client/

docs/
  decisions/
  tasks/

openapi/
  openapi.json
```

Do not add extra applications or packages without explicit approval.

---

## 7. Business scope

Required:

```text
one hardcoded market
one demo user
buy YES
buy NO
live quote
trade confirmation
portfolio
potential payouts
in-memory state
```

Out of scope:

```text
multiple users
multiple markets
sell flow
resolution
redemption
authentication
database
blockchain
wallets
trade history
cost basis
historical charts
WebSockets
background jobs
deployment infrastructure
```

A current YES/NO probability bar is allowed.

---

## 8. LMSR rules

The LMSR module is the most critical part of the project.

Required:

```text
b = 100
qYes = 0
qNo = 0
```

Trade cost:

```text
C(after) - C(before)
```

Never use:

```text
spotPrice × shares
```

as authoritative cost.

Implementation rules:

- use stable log-sum-exp;
- use stable probability calculation;
- do not round internally;
- preserve full precision;
- use explicit tolerance in tests;
- keep pricing pure;
- do not mutate inputs;
- do not import NestJS into pricing code;
- do not duplicate LMSR math in the frontend.

Follow `docs/04-lmsr-math-specification.md` exactly.

---

## 9. Backend architecture rules

Backend style:

```text
lightweight DDD-oriented modular monolith
```

Required feature module:

```text
MarketModule
```

Required primary use cases:

```text
GetMarketUseCase
GetPortfolioUseCase
GetQuoteUseCase
ExecuteTradeUseCase
```

Allowed dependency direction:

```text
presentation
  → application
  → domain

infrastructure
  → domain
```

Do not introduce:

- CQRS package;
- command bus;
- query bus;
- event bus;
- domain events;
- generic repository;
- database abstraction;
- service locator;
- speculative extension points.

Controllers must remain thin.

Repositories must be in-memory and abstracted.

Trade execution must be atomic inside one Node.js process.

---

## 10. Frontend architecture rules

Frontend:

- one page;
- no React Router;
- TanStack Query for server state;
- React Hook Form + Zod for form state;
- generated Orval hooks and models;
- no handwritten API-contract duplication;
- no LMSR formulas;
- no optimistic financial state;
- no Redux/Zustand/MobX;
- no charting library;
- dark theme without toggle.

Frontend may only calculate display-safe derived values such as remaining collateral.

---

## 11. API rules

Required endpoints:

```text
GET  /api/market
GET  /api/portfolio
POST /api/quote
POST /api/trade
```

Swagger:

```text
/api/docs
```

Global API prefix:

```text
/api
```

Fields use:

```text
camelCase
```

Quote response includes:

```text
cost
avgPrice
priceImpact
newPriceYes
marketVersion
```

Trade request includes:

```text
outcome
shares
marketVersion
```

Stale quote:

```text
409 QUOTE_STALE
```

Insufficient collateral:

```text
422 INSUFFICIENT_COLLATERAL
```

---

## 12. Validation rules

Shares:

```text
number
finite
integer
minimum 1
maximum 1000
```

Outcome:

```text
YES | NO
```

Trade market version:

```text
integer
minimum 0
```

Unknown request fields must be rejected.

Backend validation is authoritative.

Domain validation must remain defensive.

---

## 13. Atomicity and concurrency

Use an in-process lock or serialized critical section.

Protected flow:

```text
load state
validate version
calculate quote
validate collateral
apply changes to isolated copies
save both states
increment version
```

Any failure must leave:

```text
market unchanged
portfolio unchanged
marketVersion unchanged
```

The lock must always be released.

Distributed locking is out of scope.

---

## 14. Generated-code rules

Generated artifacts:

```text
openapi/openapi.json
packages/api-client/src/generated/**
```

Rules:

- generate through approved commands;
- commit generated output;
- never edit generated files manually;
- keep generated files synchronized;
- treat generation failure as task failure.

Handwritten Axios configuration may exist outside generated folders.

---

## 15. Testing rules

Required priorities:

1. LMSR pricing tests;
2. quote/trade consistency;
3. failed-trade non-mutation;
4. stale quote behavior;
5. concurrency behavior;
6. minimal API contract tests;
7. minimal frontend interaction tests.

Use:

```text
Jest for backend
Vitest + React Testing Library for frontend
```

Do not add Playwright or Cypress.

Use explicit golden values.

Do not derive expected values from production code.

Use tolerance-based assertions for LMSR results.

---

## 16. Error-handling rules

Public error shape:

```json
{
  "code": "ERROR_CODE",
  "message": "Safe user-facing message"
}
```

Validation may add:

```json
{
  "details": [
    {
      "field": "shares",
      "message": "..."
    }
  ]
}
```

Never return:

- stack traces;
- file paths;
- raw NestJS errors;
- raw Axios errors;
- internal implementation details.

---

## 17. Required quality gates

Root commands:

```bash
pnpm generate:openapi
pnpm generate:api
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

A task is complete only when all task-specific validations pass.

The project is complete only when all root quality gates pass.

---

## 18. Code-quality rules

Prefer:

- small functions;
- explicit names;
- immutable inputs;
- constructor injection;
- direct mappings;
- clear control flow;
- minimal dependencies.

Avoid:

- `any`;
- unrelated refactors;
- generic base services;
- hidden side effects;
- broad barrel files;
- circular imports;
- duplicated formulas;
- premature abstractions;
- comments that restate obvious code.

---

## 19. Dependency rules

Do not add a dependency unless:

- it is required by approved architecture;
- it materially reduces risk or boilerplate;
- it does not expand scope;
- it can be explained in the completion report.

Do not add dependencies for trivial helpers.

---

## 20. Documentation rules

Do not modify approved numbered docs unless explicitly instructed.

If implementation requires a contract change:

1. stop;
2. report the required change;
3. wait for approval.

The final README must describe the actual implementation only.

Do not claim planned or missing features as complete.

---

## 21. Task status

Track implementation in:

```text
docs/task-status.md
```

Allowed statuses:

```text
NOT_STARTED
IN_PROGRESS
BLOCKED
COMPLETE
```

Only mark `COMPLETE` after validation passes.

---

## 22. Completion report

Every task report must include:

```text
Task:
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

Do not claim success without actual command results.

---

## 23. Stop conditions

Stop and ask for clarification when:

- docs conflict;
- business behavior is undefined;
- API contract must change;
- a task requires unapproved scope;
- validation cannot pass without unrelated changes;
- generated OpenAPI and expected frontend behavior disagree;
- a dependency task is incomplete;
- required tooling is unavailable.

Do not guess.

---

## 24. Final project standard

The final repository must be:

- mathematically correct;
- easy to run;
- easy to review;
- small enough for the task;
- production-structured without overengineering;
- fully aligned with approved documentation;
- free of invented business logic.
