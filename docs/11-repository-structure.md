# Repository Structure — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `11-repository-structure.md`
- **Source of truth:** Approved project documentation

---

## 2. Repository objective

The repository must remain small, explicit, and easy for both a reviewer and an AI coding agent to navigate.

The structure must support:

- Nx integrated monorepo;
- NestJS backend;
- React + Vite frontend;
- generated OpenAPI client;
- documentation-first delivery;
- task-based Codex implementation;
- clear separation between handwritten and generated code.

---

## 3. Top-level structure

```text
lmsr-market/
├── apps/
│   ├── backend/
│   └── frontend/
│
├── packages/
│   └── api-client/
│
├── docs/
│   ├── decisions/
│   ├── tasks/
│   ├── 00-project-brief.md
│   ├── 01-functional-requirements.md
│   ├── 02-non-functional-requirements.md
│   ├── 03-domain-model.md
│   ├── 04-lmsr-math-specification.md
│   ├── 05-api-contract.md
│   ├── 06-backend-architecture.md
│   ├── 07-frontend-architecture.md
│   ├── 08-validation-and-error-handling.md
│   ├── 09-testing-strategy.md
│   ├── 10-ui-ux-specification.md
│   ├── 11-repository-structure.md
│   ├── 12-implementation-plan.md
│   ├── 13-codex-instructions.md
│   ├── 14-acceptance-checklist.md
│   └── task-status.md
│
├── openapi/
│   └── openapi.json
│
├── AGENTS.md
├── README.md
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── nx.json
├── tsconfig.base.json
├── eslint.config.mjs
├── orval.config.ts
├── .env.example
├── .gitignore
└── .editorconfig
```

Only files and packages required by the approved scope should be created.

---

## 4. Backend structure

```text
apps/backend/
├── src/
│   ├── app/
│   │   ├── market/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   ├── value-objects/
│   │   │   │   ├── pricing/
│   │   │   │   ├── errors/
│   │   │   │   └── repositories/
│   │   │   │
│   │   │   ├── application/
│   │   │   │   ├── use-cases/
│   │   │   │   └── dto/
│   │   │   │
│   │   │   ├── infrastructure/
│   │   │   │   ├── repositories/
│   │   │   │   └── concurrency/
│   │   │   │
│   │   │   ├── presentation/
│   │   │   │   ├── controllers/
│   │   │   │   ├── dto/
│   │   │   │   ├── filters/
│   │   │   │   └── validation/
│   │   │   │
│   │   │   └── market.module.ts
│   │   │
│   │   └── app.module.ts
│   │
│   ├── config/
│   │   ├── app.config.ts
│   │   └── env.validation.ts
│   │
│   ├── main.ts
│   └── openapi.ts
│
├── project.json
├── tsconfig.app.json
├── tsconfig.spec.json
├── jest.config.ts
└── AGENTS.md
```

---

## 5. Frontend structure

```text
apps/frontend/
├── src/
│   ├── app/
│   │   ├── app.tsx
│   │   ├── providers.tsx
│   │   ├── query-client.ts
│   │   └── styles.css
│   │
│   ├── features/
│   │   ├── market/
│   │   │   ├── components/
│   │   │   └── model/
│   │   │
│   │   ├── trade/
│   │   │   ├── components/
│   │   │   └── model/
│   │   │
│   │   └── portfolio/
│   │       └── components/
│   │
│   ├── shared/
│   │   ├── api/
│   │   ├── components/
│   │   └── lib/
│   │
│   └── main.tsx
│
├── project.json
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.app.json
├── tsconfig.spec.json
└── AGENTS.md
```

The frontend must not contain handwritten LMSR formulas or duplicated API contracts.

---

## 6. Generated API client structure

```text
packages/api-client/
├── src/
│   ├── generated/
│   │   ├── market/
│   │   ├── portfolio/
│   │   ├── trading/
│   │   ├── model/
│   │   └── schemas/
│   │
│   ├── mutator/
│   │   └── axios-instance.ts
│   │
│   └── index.ts
│
├── project.json
├── tsconfig.lib.json
└── package.json
```

Rules:

- generated code is committed;
- generated code is not edited manually;
- `src/mutator` may contain handwritten Axios configuration;
- frontend imports generated hooks and models through package exports;
- no second handwritten API contract package is allowed.

---

## 7. Documentation structure

```text
docs/
├── decisions/
├── tasks/
├── 00-project-brief.md
├── 01-functional-requirements.md
├── 02-non-functional-requirements.md
├── 03-domain-model.md
├── 04-lmsr-math-specification.md
├── 05-api-contract.md
├── 06-backend-architecture.md
├── 07-frontend-architecture.md
├── 08-validation-and-error-handling.md
├── 09-testing-strategy.md
├── 10-ui-ux-specification.md
├── 11-repository-structure.md
├── 12-implementation-plan.md
├── 13-codex-instructions.md
├── 14-acceptance-checklist.md
└── task-status.md
```

The numbered documents are authoritative.

Task files must reference relevant numbered documents instead of restating all requirements.

---

## 8. Task structure

Each implementation task is stored as:

```text
docs/tasks/TASK-XXX-short-name.md
```

Example:

```text
TASK-001-bootstrap-nx-workspace.md
TASK-002-implement-lmsr-pricing.md
TASK-003-add-market-domain.md
TASK-004-add-quote-use-case.md
TASK-005-add-trade-use-case.md
TASK-006-add-http-api.md
TASK-007-generate-openapi-client.md
TASK-008-build-frontend-market-view.md
TASK-009-build-trade-flow.md
TASK-010-final-validation-and-readme.md
```

The exact task list is defined in `12-implementation-plan.md`.

---

## 9. Instruction files

Required:

```text
AGENTS.md
apps/backend/AGENTS.md
apps/frontend/AGENTS.md
```

Optional:

```text
packages/api-client/AGENTS.md
```

Add the optional file only if generated-code rules are not sufficiently clear from the root instructions.

Instruction precedence:

```text
root AGENTS.md
  → nearest scoped AGENTS.md
  → approved task file
  → approved numbered documentation
```

No instruction file may override approved business requirements.

---

## 10. OpenAPI files

```text
openapi/
└── openapi.json
```

Rules:

- generated from backend Swagger decorators;
- used as Orval input;
- committed to Git;
- regenerated through Nx/pnpm command;
- never edited manually.

---

## 11. Root commands

The root `package.json` must expose:

```json
{
  "scripts": {
    "dev": "...",
    "lint": "...",
    "test": "...",
    "typecheck": "...",
    "build": "...",
    "generate:openapi": "...",
    "generate:api": "..."
  }
}
```

Exact Nx commands may differ, but command names must remain stable.

---

## 12. Nx project boundaries

Expected Nx projects:

```text
backend
frontend
api-client
```

Dependency direction:

```text
frontend → api-client
backend  → no frontend dependency
api-client → no backend runtime dependency
```

Backend domain code must not depend on frontend or generated client code.

---

## 13. Naming conventions

### Files

Use:

```text
kebab-case.ts
kebab-case.spec.ts
```

### Classes

Use:

```text
PascalCase
```

### Functions and variables

Use:

```text
camelCase
```

### Constants

Use:

```text
UPPER_SNAKE_CASE
```

only for true constants such as:

```text
LMSR_LIQUIDITY_PARAMETER
MAX_TRADE_SHARES
```

### DTOs

Use explicit suffixes:

```text
QuoteRequestDto
QuoteResponseDto
TradeRequestDto
TradeResponseDto
```

---

## 14. Import rules

Prefer workspace aliases over deep relative imports across project boundaries.

Examples:

```ts
import { ... } from '@lmsr-market/api-client';
```

Within a small local folder, relative imports are acceptable.

Avoid barrel files that create circular dependencies.

---

## 15. Test file placement

Backend unit tests may be colocated:

```text
lmsr-pricing.ts
lmsr-pricing.spec.ts
```

Frontend component tests may be colocated:

```text
trade-panel.tsx
trade-panel.spec.tsx
```

Large separate test trees are not required.

---

## 16. Environment files

Required:

```text
.env.example
```

Expected values:

```text
BACKEND_PORT=3000
FRONTEND_ORIGIN=http://localhost:4200
API_BASE_URL=http://localhost:3000
```

Real `.env` files must not be committed.

---

## 17. Files that must be generated

Generated:

```text
openapi/openapi.json
packages/api-client/src/generated/**
```

Handwritten:

```text
business logic
DTOs
controllers
use cases
repositories
frontend components
tests
documentation
Axios mutator
```

Generated and handwritten code must remain clearly separated.

---

## 18. Files and packages not allowed

Do not add without explicit approval:

```text
apps/admin
apps/worker
apps/storybook
packages/domain
packages/shared-contracts
packages/state
packages/utils
Docker files
Kubernetes manifests
database migrations
Prisma schema
GraphQL schema
WebSocket gateway
```

A new package is justified only when both applications genuinely share executable code.

---

## 19. README position

The root `README.md` is the entry point for reviewers.

It must reference the `docs/` directory but remain independently sufficient for:

- setup;
- run;
- test;
- build;
- architecture overview;
- LMSR explanation;
- trade-offs.

The README is created after implementation so that it reflects the actual repository.

---

## 20. Repository definition of done

The repository structure is complete when:

- Nx recognizes all approved projects;
- root commands work;
- backend and frontend are separated;
- generated client has a dedicated package;
- documentation is organized and numbered;
- task files are isolated under `docs/tasks`;
- instruction files exist at approved scopes;
- generated code is clearly separated;
- no unnecessary package or application exists;
- dependency direction is enforceable and understandable.
