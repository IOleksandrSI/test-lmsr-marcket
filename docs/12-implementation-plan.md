# Implementation Plan — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `12-implementation-plan.md`
- **Source of truth:** Approved project documentation

---

## 2. Delivery objective

Implement the approved LMSR Market application through small, reviewable, dependency-ordered tasks.

The plan is optimized for AI-assisted delivery with OpenAI Codex.

Each task must:

- have a narrow objective;
- reference approved documents;
- avoid unapproved scope;
- leave the repository in a valid state;
- include validation commands;
- stop on failed validation;
- produce a short completion report.

The implementation sequence prioritizes the core LMSR mathematics before HTTP or UI work.

---

## 3. Delivery phases

The project is delivered in seven phases:

1. workspace bootstrap;
2. backend domain and pricing;
3. backend application and persistence;
4. backend HTTP and OpenAPI;
5. generated API client;
6. frontend implementation;
7. final validation and README.

---

## 4. Phase 1 — Workspace bootstrap

### TASK-001 — Bootstrap Nx workspace

Objective:

Create the Nx integrated monorepo with the approved applications and package.

Scope:

```text
apps/backend
apps/frontend
packages/api-client
docs
openapi
```

Required work:

- initialize Nx workspace;
- configure pnpm;
- create NestJS backend using Express;
- create React + Vite frontend;
- create buildable API client library/package;
- enable strict TypeScript;
- configure root scripts;
- add `.env.example`;
- add baseline lint, test, typecheck, and build targets.

Validation:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build
```

Out of scope:

- business logic;
- API endpoints;
- UI features;
- generated API code.

---

### TASK-002 — Add project instructions and documentation structure

Objective:

Add approved instruction files and documentation directories.

Required work:

```text
AGENTS.md
apps/backend/AGENTS.md
apps/frontend/AGENTS.md
docs/tasks/
docs/task-status.md
```

Validation:

- all files exist;
- instructions reference approved documents;
- no instruction contradicts business requirements.

Out of scope:

- implementation code.

---

## 5. Phase 2 — Backend domain and pricing

### TASK-003 — Implement LMSR pricing module

Objective:

Implement the pure numerically stable LMSR pricing module.

Required behavior:

- stable cost function using log-sum-exp;
- stable spot-price calculation;
- YES and NO buy quote calculation;
- average execution price;
- price impact;
- resulting YES probability;
- immutable inputs;
- approved validation rules.

Required tests:

- initial prices;
- probability invariant;
- golden vector;
- symmetry vector;
- directionality;
- invalid inputs;
- large valid quantities;
- deterministic results;
- input immutability.

Validation:

```bash
pnpm nx test backend --testPathPattern=lmsr
pnpm nx typecheck backend
```

Out of scope:

- NestJS providers;
- repositories;
- HTTP;
- portfolio logic.

---

### TASK-004 — Implement domain model

Objective:

Implement approved domain aggregates, value objects, errors, and repository contracts.

Required work:

- `Market`;
- `Portfolio`;
- `Outcome`;
- `Shares`;
- `Collateral`;
- `MarketVersion`;
- domain errors;
- `MarketRepository`;
- `PortfolioRepository`.

Required tests:

- market purchase behavior;
- portfolio purchase behavior;
- payout behavior;
- value-object validation;
- aggregate invariants.

Validation:

```bash
pnpm nx test backend
pnpm nx typecheck backend
```

Out of scope:

- repository implementations;
- controllers;
- Swagger.

---

## 6. Phase 3 — Backend application and persistence

### TASK-005 — Implement in-memory repositories

Objective:

Implement isolated in-memory persistence for market and portfolio.

Required work:

- approved initial market state;
- approved initial portfolio state;
- safe copy semantics;
- complete aggregate save;
- deterministic reset on process restart.

Required tests:

- default state;
- saved state retrieval;
- no mutable reference leakage.

Validation:

```bash
pnpm nx test backend
pnpm nx typecheck backend
```

---

### TASK-006 — Implement application use cases

Objective:

Implement:

```text
GetMarketUseCase
GetPortfolioUseCase
GetQuoteUseCase
ExecuteTradeUseCase
```

Required behavior:

- market read returns calculated prices;
- portfolio read returns payout fields;
- quote does not mutate state;
- quote ignores insufficient collateral;
- trade uses shared pricing function;
- trade validates version;
- trade validates collateral;
- trade updates market and portfolio consistently.

Required tests:

- quote non-mutation;
- quote/trade agreement;
- successful YES trade;
- successful NO trade;
- stale quote;
- insufficient collateral;
- failed-trade atomicity.

Validation:

```bash
pnpm nx test backend
pnpm nx typecheck backend
```

---

### TASK-007 — Add in-process trade lock

Objective:

Protect trade execution inside one Node.js process.

Required behavior:

- serialize critical section;
- always release lock;
- no lost update;
- same-version concurrent trades result in exactly one success and one stale failure.

Required tests:

- concurrent trade scenario;
- lock release after failure;
- final state consistency.

Validation:

```bash
pnpm nx test backend
pnpm nx typecheck backend
```

---

## 7. Phase 4 — Backend HTTP and OpenAPI

### TASK-008 — Implement NestJS API

Objective:

Expose the four approved REST endpoints.

Endpoints:

```text
GET  /api/market
GET  /api/portfolio
POST /api/quote
POST /api/trade
```

Required work:

- controllers;
- request DTOs;
- response DTOs;
- mapping;
- global validation pipe;
- normalized validation errors;
- domain exception filter;
- CORS;
- configuration validation.

Required tests:

- required endpoint response shapes;
- invalid request returns `400`;
- stale quote returns `409`;
- insufficient collateral returns `422`;
- unexpected error returns safe `500`.

Validation:

```bash
pnpm nx test backend
pnpm nx lint backend
pnpm nx typecheck backend
pnpm nx build backend
```

---

### TASK-009 — Add Swagger and OpenAPI generation

Objective:

Document the API and generate deterministic OpenAPI output.

Required work:

- Swagger UI at `/api/docs`;
- operation tags and summaries;
- request/response schemas;
- examples;
- known error responses;
- `openapi.ts`;
- generation target writing `openapi/openapi.json`.

Validation:

```bash
pnpm generate:openapi
```

Checks:

- file exists;
- four required endpoints exist;
- schemas exist;
- JSON is valid.

---

## 8. Phase 5 — Generated API client

### TASK-010 — Configure Orval

Objective:

Generate the approved frontend API integration from OpenAPI.

Required work:

- `orval.config.ts`;
- Axios mutator;
- TypeScript models;
- TanStack Query hooks;
- Zod schemas where supported;
- package exports;
- generated code committed.

Validation:

```bash
pnpm generate:openapi
pnpm generate:api
pnpm nx typecheck api-client
pnpm nx build api-client
```

Out of scope:

- handwritten duplicate contracts;
- manual changes inside generated files.

---

## 9. Phase 6 — Frontend implementation

### TASK-011 — Add frontend shell and providers

Objective:

Create the application shell and shared runtime providers.

Required work:

- TanStack Query provider;
- toast provider;
- dark theme;
- Axios configuration;
- formatting utilities;
- loading and error cards;
- desktop page shell.

Validation:

```bash
pnpm nx lint frontend
pnpm nx typecheck frontend
pnpm nx build frontend
```

---

### TASK-012 — Implement market and portfolio panels

Objective:

Display backend market and portfolio state.

Required work:

- market query;
- portfolio query;
- market question;
- status;
- YES/NO percentages;
- probability bar;
- collateral;
- holdings;
- payout values;
- initial skeletons;
- retry states.

Required tests:

- loading state;
- successful rendering;
- retry/error state;
- probability and payout formatting.

Validation:

```bash
pnpm nx test frontend
pnpm nx typecheck frontend
```

---

### TASK-013 — Implement trade form and live quote

Objective:

Implement outcome selection, shares input, validation, debounce, and live quote.

Required work:

- React Hook Form;
- Zod schema;
- YES/NO tabs;
- integer validation;
- 300 ms debounce;
- generated quote hook;
- stale quote clearing;
- quote loading/error states;
- cost;
- average price;
- price impact;
- resulting YES probability;
- insufficient collateral warning.

Required tests:

- invalid shares;
- valid quote display;
- previous quote cleared;
- insufficient collateral disables action.

Validation:

```bash
pnpm nx test frontend
pnpm nx lint frontend
pnpm nx typecheck frontend
```

---

### TASK-014 — Implement confirmation and trade execution

Objective:

Complete the confirm-and-execute flow.

Required work:

- confirmation dialog;
- approved quote details;
- trade mutation;
- market version submission;
- duplicate-submit protection;
- success toast;
- stale quote handling;
- insufficient collateral handling;
- query invalidation;
- input reset.

Required tests:

- dialog content;
- mutation payload;
- success behavior;
- stale quote behavior;
- trade failure behavior.

Validation:

```bash
pnpm nx test frontend
pnpm nx lint frontend
pnpm nx typecheck frontend
pnpm nx build frontend
```

---

## 10. Phase 7 — Integration and completion

### TASK-015 — Validate full local flow

Objective:

Verify the backend, generated client, and frontend work together.

Required scenarios:

1. initial state loads;
2. quote 10 YES;
3. execute 10 YES;
4. market probability updates;
5. portfolio updates;
6. quote NO;
7. stale quote returns `409`;
8. insufficient collateral prevents trade;
9. frontend reload preserves backend in-memory state;
10. backend restart resets state.

Validation:

```bash
pnpm generate:openapi
pnpm generate:api
pnpm dev
```

No new features may be added during this task.

---

### TASK-016 — Final quality review

Objective:

Run all repository quality gates and fix confirmed defects only.

Validation:

```bash
pnpm generate:openapi
pnpm generate:api
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Review:

- no duplicated LMSR math;
- no handwritten duplicate API models;
- no partial trade mutation;
- no unapproved scope;
- generated files current;
- all docs match implementation.

---

### TASK-017 — Write final README

Objective:

Create the reviewer-facing README from the actual implementation.

Required sections:

- project overview;
- prerequisites;
- install;
- run;
- test;
- lint;
- typecheck;
- build;
- OpenAPI generation;
- Orval generation;
- repository structure;
- LMSR formulas;
- numerical stability;
- price-impact definition;
- rounding;
- concurrency;
- assumptions;
- trade-offs;
- limitations;
- future improvements;
- AI-assisted development disclosure.

Validation:

- all commands copied from README work;
- README does not claim unimplemented features.

---

## 11. Task execution rules

Codex must execute tasks in order unless a task explicitly states that it may run independently.

For each task:

1. read relevant numbered documents;
2. inspect current repository state;
3. produce a short plan;
4. identify contradictions;
5. implement only approved scope;
6. run listed validation commands;
7. stop on failure;
8. update `docs/task-status.md`;
9. produce a completion report.

Codex must not continue to the next task when validation fails.

---

## 12. Task completion report

Each task report must contain:

```text
Task:
Status:
Files changed:
Behavior implemented:
Validation run:
Validation result:
Assumptions:
Known issues:
```

No task may be marked complete with failing validation.

---

## 13. Dependency order

```text
TASK-001
  ↓
TASK-002
  ↓
TASK-003
  ↓
TASK-004
  ↓
TASK-005
  ↓
TASK-006
  ↓
TASK-007
  ↓
TASK-008
  ↓
TASK-009
  ↓
TASK-010
  ↓
TASK-011
  ↓
TASK-012
  ↓
TASK-013
  ↓
TASK-014
  ↓
TASK-015
  ↓
TASK-016
  ↓
TASK-017
```

---

## 14. Scope guard

Throughout implementation, do not add:

- multiple users;
- multiple markets;
- sell flow;
- resolution;
- redemption;
- database;
- authentication;
- blockchain;
- historical chart;
- trade history;
- cost-basis tracking;
- CQRS framework;
- event bus;
- WebSockets;
- deployment infrastructure.

Any discovered requirement conflict must be reported rather than silently resolved.

---

## 15. Implementation-plan definition of done

The plan is complete when:

- all tasks are dependency ordered;
- each task is small and independently reviewable;
- every task includes validation;
- core mathematics are implemented first;
- generated API flow precedes frontend API usage;
- frontend work is split by behavior;
- final integration and README tasks are explicit;
- optional scope is excluded.
