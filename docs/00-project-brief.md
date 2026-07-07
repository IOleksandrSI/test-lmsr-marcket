# Project Brief — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Delivery approach:** Documentation-first, AI-assisted implementation
- **Primary implementation agent:** OpenAI Codex
- **Source of truth:** Original technical task plus approved project documentation
- **Original task scope:** Mini binary prediction market using LMSR
- **Expected implementation style:** Production-style implementation within the boundaries of the technical task

---

## 2. Project objective

Build a small but production-structured prediction market application that demonstrates:

- correct and numerically robust LMSR pricing;
- clean separation of domain logic, application orchestration, infrastructure, HTTP, and UI;
- an OpenAPI-first frontend integration flow;
- predictable in-memory state handling;
- automated validation through tests, linting, type checking, builds, and generated-client checks;
- clear technical documentation suitable for live implementation review.

The solution must remain intentionally small. Production-style means explicit boundaries, reliable validation, testability, and documented trade-offs—not enterprise-scale infrastructure or speculative abstractions.

---

## 3. Product summary

The application contains one hardcoded binary market:

> **Will BTC close above $100,000 on 31 Dec 2026?**

The market has two outcomes:

- `YES`
- `NO`

The initial LMSR state is:

```text
b = 100
qYes = 0
qNo = 0
```

The required default demo portfolio starts with:

```text
collateral = 1000.00 USDC
yesShares = 0
noShares = 0
```

Users can:

- inspect the current market probabilities;
- request a live quote for buying `YES` or `NO` shares;
- see cost, average price, price impact, and resulting YES probability;
- confirm a trade;
- inspect updated collateral, holdings, and potential payouts.

Market resolution and redemption are not part of the required implementation.

---

## 4. Delivery principles

The implementation must prioritize, in this order:

1. Correct LMSR mathematics.
2. Numerical stability.
3. Quote/trade consistency.
4. Clear domain and application boundaries.
5. Reliable validation and state updates.
6. Test coverage required by the task.
7. Readable UI that exposes price impact clearly.
8. Small implementation surface.
9. Clear README and engineering trade-offs.

The project may take slightly longer than the original four-hour estimate because Nx, Swagger, Orval, Zod, structured documentation, and AI validation are intentionally included. AI assistance is expected to reduce implementation time, but it does not reduce the correctness requirements.

---

## 5. Approved technology stack

### 5.1 Repository and tooling

- **Monorepo:** Nx integrated workspace
- **Package manager:** pnpm
- **Language:** TypeScript with strict mode
- **Repository layout:**

```text
apps/
  backend/
  frontend/

packages/
  api-client/
  shared-ui/          # only if actually useful
  testing/            # only if actually useful

docs/
  decisions/
  tasks/
```

Nx is responsible for project orchestration, dependency graph management, caching, builds, tests, linting, and affected commands.

Required root commands:

```bash
pnpm dev
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm generate:openapi
pnpm generate:api
```

Nx affected commands must also be available for CI-oriented validation, but they must not complicate local execution.

### 5.2 Backend

- NestJS
- Express adapter
- Swagger / OpenAPI through `@nestjs/swagger`
- Jest
- In-memory persistence
- Repository abstraction with an in-memory implementation
- No database
- No ORM
- No authentication
- No blockchain integration

### 5.3 Frontend

- React
- TypeScript
- Nx React integration
- Vite
- shadcn/ui
- TanStack Query
- React Hook Form
- Zod
- Axios
- Orval-generated API client and TanStack Query hooks

### 5.4 API generation

The backend OpenAPI document is generated into a repository file by an Nx target:

```text
openapi/openapi.json
```

Orval uses that generated document as its input.

A public runtime JSON endpoint is not required. Swagger UI remains available at:

```text
/api/docs
```

The generated client is stored in:

```text
packages/api-client/src/generated
```

Generated files:

- are committed to Git;
- must not be edited manually;
- are regenerated only from the OpenAPI document;
- provide the frontend API types, Axios calls, TanStack Query hooks, and Zod schemas where supported by the selected Orval configuration.

No parallel handwritten API contract layer will be maintained.

---

## 6. Architecture direction

### 6.1 Overall style

The backend uses a **lightweight DDD-oriented modular monolith**.

DDD is applied only where it improves clarity:

- domain language;
- domain invariants;
- pure pricing behavior;
- application use cases;
- repository boundary;
- infrastructure implementation;
- transport isolation.

The project must not introduce full enterprise DDD ceremony such as aggregates, domain events, buses, factories, or generic repositories unless the task genuinely requires them.

### 6.2 Backend module

The LMSR functionality remains one cohesive backend feature module rather than being split into several business modules.

Suggested structure:

```text
apps/backend/src/
  app/
    market/
      domain/
        lmsr-pricing.ts
        lmsr-pricing.spec.ts
        market-state.ts
        portfolio.ts
        trade.ts
        errors.ts

      application/
        get-market.use-case.ts
        get-portfolio.use-case.ts
        get-quote.use-case.ts
        execute-trade.use-case.ts

      infrastructure/
        in-memory-market.repository.ts
        in-memory-portfolio.repository.ts
        in-process-trade-lock.ts

      presentation/
        market.controller.ts
        dto/
        presenters/

      market.module.ts

  main.ts
```

The exact file count may be reduced if the same boundaries remain explicit.

### 6.3 Pricing boundary

The LMSR pricing implementation must be:

- pure;
- deterministic;
- stateless;
- free of NestJS dependencies;
- free of HTTP concerns;
- free of repository access;
- independently unit-tested.

The pricing logic must not be duplicated in controllers, application services, or the frontend.

### 6.4 State boundary

Market and portfolio state are accessed through repository abstractions.

The initial implementation uses in-memory repository implementations. State resets when the backend process restarts.

Trade execution must be atomic inside one Node.js process:

```text
read current state
calculate quote
validate collateral
update market
update portfolio
commit both changes
```

A minimal in-process mutex or serialized critical section will be used. Distributed locking is out of scope.

---

## 7. API direction

### 7.1 Global API settings

- Global prefix: `/api`
- No URL versioning
- Swagger UI: `/api/docs`
- JSON fields: `camelCase`
- Swagger decorators on DTOs and operations
- Request and response examples in Swagger
- Structured error responses
- CORS restricted to the configured frontend origin

### 7.2 Required endpoints

```text
GET  /api/market
GET  /api/portfolio
POST /api/quote
POST /api/trade
```

The API must preserve the behavior required by the original task.

The server remains the sole authority for:

- LMSR cost;
- average price;
- price impact;
- resulting probability;
- balance validation;
- market mutation;
- portfolio mutation.

### 7.3 Quote and trade consistency

`POST /api/quote` performs a dry run and must not mutate state.

`POST /api/trade` must invoke the same pricing operation used by the quote flow.

For an unchanged state and the same request, quote and trade must produce the same pricing result.

Quote execution uses optimistic concurrency control:

- the quote response includes `marketVersion`;
- the trade request includes the quoted `marketVersion`;
- if the current market version differs, the backend returns `409 Conflict` with `QUOTE_STALE`;
- the frontend refreshes market data and the quote, displays a toast, and requires the user to confirm again.

This ensures the user confirms the same market state that produced the displayed quote.

---

## 8. LMSR rules

The fixed liquidity parameter is:

```text
b = 100
```

The initial quantities are:

```text
qYes = 0
qNo = 0
```

Cost function:

```text
C(qYes, qNo)
  = b × ln(exp(qYes / b) + exp(qNo / b))
```

Spot prices:

```text
pYes
  = exp(qYes / b)
    / (exp(qYes / b) + exp(qNo / b))

pNo
  = exp(qNo / b)
    / (exp(qYes / b) + exp(qNo / b))
```

Required invariant:

```text
pYes + pNo ≈ 1
```

Trade cost is the difference between LMSR cost-function states:

```text
tradeCost = C(afterTrade) - C(beforeTrade)
```

It must never be calculated as:

```text
spotPrice × shares
```

### Numerical decisions

- Use a numerically stable log-sum-exp implementation.
- Use a stable logistic formulation for spot prices.
- Use JavaScript `number`.
- Reject non-finite inputs.
- Required buy quantity is an integer.
- Minimum quantity: `1`.
- Maximum quantity per request: `1000`.
- Preserve full precision throughout backend calculations.
- Perform display rounding only in the frontend.
- Floating-point comparisons use explicit tolerances.
- Balance comparison may use a small documented epsilon.

### Price impact

For a buy quote:

```text
averagePrice = cost / shares

priceImpact =
  ((averagePrice - currentOutcomePrice) / currentOutcomePrice) × 100
```

The API response remains aligned with the original task and includes the minimum metadata required for stale-quote protection:

```text
cost
avgPrice
priceImpact
newPriceYes
marketVersion
```

The implementation does not track individual acquisition lots or historical purchase prices in the initial scope. The average price in a quote is the average execution price of the proposed trade:

```text
avgPrice = cost / shares
```

Historical cost basis, realized profit, unrealized profit, and per-lot accounting are out of scope.

---

## 9. Frontend direction

The frontend must be simple, functional, and visually close enough to a prediction-market product to make the interaction understandable.

Required UI capabilities:

- show the market question;
- show current YES and NO probabilities;
- select `YES` or `NO` through shadcn/ui Tabs;
- enter an integer number of shares;
- request a debounced live quote from the backend;
- show cost;
- show average price;
- show price impact;
- show resulting YES probability;
- show a confirmation dialog before execution;
- execute the trade;
- show success and error toasts;
- show collateral;
- show YES and NO holdings;
- show potential payout for each resolution outcome.

Frontend server state is managed through TanStack Query.

Form state is managed through React Hook Form and Zod.

Quote requests use a 300 ms debounce.

After a successful trade, the frontend must:

1. invalidate or refetch market state;
2. invalidate or refetch portfolio state;
3. clear the share input;
4. invalidate stale quote data;
5. show a success toast.

The frontend must not reproduce the LMSR formulas.

The application uses a dark visual theme without a theme toggle.

Mobile-specific optimization is not required, but the UI must remain usable at common desktop widths.

The frontend is a single-page application without React Router. Market, trade, portfolio, and the probability chart are rendered on the same page.

---

## 10. Validation and errors

The backend must reject:

- unsupported outcomes;
- non-numeric shares;
- non-integer shares;
- shares below `1`;
- shares above `1000`;
- `NaN`;
- `Infinity`;
- insufficient collateral;
- requests against a non-open market;
- stale quote execution if quote versioning is approved.

Base error shape:

```json
{
  "code": "INSUFFICIENT_COLLATERAL",
  "message": "Insufficient collateral to execute trade"
}
```

Validation errors may include a structured `details` field.

Candidate error codes:

```text
VALIDATION_ERROR
MARKET_CLOSED
INSUFFICIENT_COLLATERAL
INVALID_OUTCOME
INVALID_SHARES
QUOTE_STALE
INTERNAL_ERROR
```

Unexpected stack traces must not be returned to the frontend.

Any failed trade must leave both market and portfolio state unchanged.

---

## 11. Testing direction

The required testing scope follows the original task and remains intentionally focused.

### Required backend tests

- Pure LMSR pricing unit tests with Jest.
- Golden vector.
- Edge cases.
- Numerical invariant checks.
- Input immutability.
- Large valid quantity values remain finite.

### Minimal application/API validation

Only the smallest tests necessary to demonstrate the required task behavior should be added:

- quote does not mutate state;
- trade updates state consistently;
- quote and immediate trade agree for the same state;
- insufficient collateral causes no partial mutation.

Large controller or e2e suites are not required unless needed to verify an otherwise untested requirement.

### Frontend tests

Keep frontend tests minimal and behavior-oriented:

- trade form validation;
- quote rendering;
- basic error or successful trade behavior.

Playwright is out of scope.

---

## 12. Documentation requirements

The repository README must cover:

- project purpose;
- prerequisites;
- installation;
- development commands;
- frontend and backend startup;
- test commands;
- linting;
- type checking;
- production builds;
- OpenAPI generation;
- Orval client generation;
- repository structure;
- LMSR formulas;
- cost-function-difference pricing;
- price-impact definition;
- numerical stability;
- rounding decisions;
- state assumptions;
- concurrency assumptions;
- limitations;
- trade-offs;
- future improvements;
- AI-assisted development disclosure.

Mermaid diagrams, screenshots, and extensive presentation assets are not required.

An `.env.example` must be provided.

Default ports:

```text
backend: 3000
frontend: 4200
```

---

## 13. AI-assisted delivery workflow

The primary implementation agent is OpenAI Codex.

The root instruction file is:

```text
AGENTS.md
```

Additional scoped instruction files are expected in:

```text
apps/backend/AGENTS.md
apps/frontend/AGENTS.md
```

A pricing-specific scoped instruction file may be added only if it provides rules not already covered by the backend instructions.

Codex must:

1. read all relevant approved documents before implementation;
2. produce a plan before editing code;
3. identify contradictions instead of silently resolving business requirements;
4. never change approved documentation without explicit approval;
5. implement one bounded task at a time;
6. run validation after every task;
7. stop when required validation fails;
8. produce a short implementation report after every task;
9. avoid optional features until all required scope is complete.

Task files are stored under:

```text
docs/tasks/
```

Task status is tracked in:

```text
docs/task-status.md
```

Each task must include:

- objective;
- background;
- dependencies;
- in-scope work;
- out-of-scope work;
- expected files;
- implementation rules;
- acceptance criteria;
- validation commands;
- completion report format.

Tasks should normally represent 15–45 minutes of focused implementation work.

---

## 14. Required scope

The required scope is the original technical task plus the approved technical implementation decisions:

- one hardcoded LMSR market;
- one default demo portfolio;
- buy `YES`;
- buy `NO`;
- live quote;
- trade confirmation;
- updated market;
- updated portfolio;
- potential payouts;
- NestJS backend;
- Express adapter;
- Swagger UI;
- generated OpenAPI document;
- Orval-generated Axios client;
- generated TanStack Query hooks;
- Zod validation;
- React frontend;
- shadcn/ui;
- Nx monorepo;
- in-memory repositories;
- pricing unit tests;
- minimal integration validation;
- README;
- AI instructions and task documentation.

---

## 15. Explicitly excluded scope

Unless approved in a later specification, the following remain out of scope:

- authentication;
- database persistence;
- ORM;
- blockchain integration;
- wallet integration;
- market resolution;
- redemption;
- sell flow;
- WebSockets;
- trade history;
- admin panel;
- deployment infrastructure;
- distributed locking;
- event-driven architecture;
- background jobs.

Approved optional UI enhancement:

- a simple chart showing current YES/NO probability values.

The chart is informational only. It does not represent historical price movement and must not become a separate source of truth. It must render values received from the backend.

Multiple users are not part of the initial implementation. The application uses one demo user, as required by the original task.

---

## 16. Definition of done

The implementation is complete only when:

- all approved functional requirements are implemented;
- LMSR unit tests pass;
- required integration tests pass;
- frontend minimal tests pass;
- linting passes;
- TypeScript type checking passes;
- backend production build passes;
- frontend production build passes;
- OpenAPI generation passes;
- Orval generation passes;
- generated files are current;
- the frontend uses generated API integrations;
- Swagger documentation is complete;
- the README is complete and accurate;
- no required behavior is implemented only on the frontend;
- no unapproved optional scope is included;
- all known limitations are documented honestly.

---

## 17. Approved interaction decisions

1. The initial implementation includes a simple current YES/NO probability chart.
2. The application has one demo user only.
3. No `userId` is transmitted by the frontend.
4. The frontend is one page and does not use React Router.
5. Quote execution uses `marketVersion` optimistic concurrency.
6. A stale quote returns HTTP `409` with `QUOTE_STALE`.
7. After a stale quote, the frontend refreshes the quote, shows a toast, and requires confirmation again.
8. The confirmation dialog shows:
   - outcome;
   - shares;
   - total cost;
   - average price;
   - price impact;
   - current YES probability;
   - resulting YES probability;
   - remaining collateral.
9. Shares are integer values from `1` through `1000`.
10. The UI uses a dark theme without a theme switch.
11. Per-trade acquisition lots and historical cost basis are not tracked.
