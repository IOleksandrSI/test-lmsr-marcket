# Backend Architecture — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `06-backend-architecture.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Architectural objective

The backend must provide a small, production-structured NestJS application that preserves:

- pure LMSR domain logic;
- explicit application use cases;
- transport isolation;
- repository abstractions;
- atomic in-memory trade execution;
- Swagger/OpenAPI generation;
- minimal implementation complexity.

The architecture follows a lightweight DDD-oriented modular monolith.

---

## 3. Runtime and framework

The backend uses:

- NestJS;
- Express adapter;
- TypeScript strict mode;
- Jest;
- in-memory repositories;
- Swagger through `@nestjs/swagger`;
- `class-validator`;
- `class-transformer`.

The backend runs as one Node.js process.

No database, ORM, message broker, authentication, blockchain integration, or background jobs are required.

---

## 4. Module structure

The backend contains one cohesive feature module:

```text
apps/backend/src/app/market/
  domain/
  application/
  infrastructure/
  presentation/
  market.module.ts
```

The project must not split the feature into separate `TradingModule`, `PortfolioModule`, or `PricingModule` unless a real dependency boundary requires it.

The `MarketModule` owns:

- market reads;
- portfolio reads;
- quote calculation;
- trade execution;
- in-memory persistence;
- controllers;
- providers.

---

## 5. Suggested file structure

```text
apps/backend/src/
  app/
    market/
      domain/
        entities/
          market.ts
          portfolio.ts

        value-objects/
          outcome.ts
          shares.ts
          collateral.ts
          market-version.ts

        pricing/
          lmsr-pricing.ts
          lmsr-pricing.spec.ts
          lmsr.types.ts

        errors/
          invalid-shares.error.ts
          invalid-outcome.error.ts
          market-closed.error.ts
          insufficient-collateral.error.ts
          stale-quote.error.ts

        repositories/
          market.repository.ts
          portfolio.repository.ts

      application/
        use-cases/
          get-market.use-case.ts
          get-portfolio.use-case.ts
          get-quote.use-case.ts
          execute-trade.use-case.ts

        dto/
          trade-quote.result.ts
          executed-trade.result.ts

      infrastructure/
        repositories/
          in-memory-market.repository.ts
          in-memory-portfolio.repository.ts

        concurrency/
          in-process-trade-lock.ts

      presentation/
        controllers/
          market.controller.ts
          portfolio.controller.ts
          trading.controller.ts

        dto/
          quote-request.dto.ts
          trade-request.dto.ts
          market-response.dto.ts
          portfolio-response.dto.ts
          quote-response.dto.ts
          trade-response.dto.ts
          api-error-response.dto.ts

        filters/
          domain-exception.filter.ts

        validation/
          validation-exception.factory.ts

      market.module.ts

    app.module.ts

  config/
    app.config.ts
    env.validation.ts

  main.ts
  openapi.ts
```

The exact number of files may be reduced if all approved boundaries remain explicit.

---

## 6. Layer responsibilities

### 6.1 Domain layer

The domain layer owns:

- `Market` aggregate;
- `Portfolio` aggregate;
- value objects;
- LMSR pricing;
- domain invariants;
- repository interfaces;
- domain errors.

The domain layer must not import:

- NestJS;
- controllers;
- Swagger;
- repositories implementations;
- HTTP types;
- environment configuration.

### 6.2 Application layer

The application layer owns:

- use-case orchestration;
- repository coordination;
- lock usage;
- stale version validation;
- quote/trade flow;
- result composition.

The application layer may depend on:

- domain types;
- repository interfaces;
- trade lock abstraction.

It must not depend directly on controllers or Swagger DTOs.

### 6.3 Infrastructure layer

The infrastructure layer owns:

- in-memory repository implementations;
- in-process lock implementation;
- initialization of default state.

It may depend on domain interfaces and aggregates.

### 6.4 Presentation layer

The presentation layer owns:

- controllers;
- transport DTOs;
- Swagger decorators;
- request validation;
- error mapping;
- response mapping.

Controllers must remain thin.

They must not contain:

- LMSR formulas;
- balance checks;
- repository access;
- mutation logic.

---

## 7. Application use cases

The backend uses exactly four primary use cases.

### 7.1 GetMarketUseCase

Responsibilities:

```text
load market
calculate current prices
map to market result
```

It must not mutate state.

### 7.2 GetPortfolioUseCase

Responsibilities:

```text
load portfolio
calculate payoutIfYes
calculate payoutIfNo
map to portfolio result
```

It must not mutate state.

### 7.3 GetQuoteUseCase

Responsibilities:

```text
load market
validate market open
calculate quote
return quote with current market version
```

It must not:

- lock trade execution;
- mutate market;
- mutate portfolio;
- reject due to insufficient collateral.

### 7.4 ExecuteTradeUseCase

Responsibilities:

```text
acquire in-process lock
load market
load portfolio
validate market open
validate expected market version
calculate quote
validate collateral
apply purchase to cloned market
apply purchase to cloned portfolio
save both states
return quote + market + portfolio
release lock
```

No CQRS package, command bus, query bus, or handler classes are required.

---

## 8. Repository abstractions

### 8.1 MarketRepository

```ts
export abstract class MarketRepository {
  abstract get(): Promise<Market>;
  abstract save(market: Market): Promise<void>;
}
```

### 8.2 PortfolioRepository

```ts
export abstract class PortfolioRepository {
  abstract get(): Promise<Portfolio>;
  abstract save(portfolio: Portfolio): Promise<void>;
}
```

NestJS DI may use abstract classes or injection tokens.

Generic repository abstractions are prohibited.

### 8.3 Repository behavior

In-memory repositories must:

- initialize approved default state;
- return copies or safely isolated aggregate instances;
- avoid exposing mutable shared state;
- save complete aggregate state;
- remain deterministic.

---

## 9. Atomic trade execution

### 9.1 Lock

Use a minimal `InProcessTradeLock`.

The implementation may use:

- a promise queue;
- a lightweight mutex package;
- a small custom mutex.

The chosen implementation must be easy to explain and unit-test.

### 9.2 Critical section

The lock must protect the entire trade flow:

```text
read state
validate version
calculate quote
validate collateral
mutate cloned aggregates
save both
```

### 9.3 No partial commit

Repositories must not be updated before all validations and aggregate mutations succeed.

The execute use case should operate on isolated copies and persist only after successful completion.

### 9.4 Failure behavior

For any error:

- market remains unchanged;
- portfolio remains unchanged;
- market version remains unchanged;
- lock is released.

### 9.5 Scope limitation

The lock protects only one backend process.

Multi-process or distributed consistency is out of scope.

---

## 10. Dependency injection

`MarketModule` provides:

- repository abstractions;
- in-memory implementations;
- trade lock;
- use cases;
- controllers.

Suggested bindings:

```ts
{
  provide: MarketRepository,
  useClass: InMemoryMarketRepository,
}

{
  provide: PortfolioRepository,
  useClass: InMemoryPortfolioRepository,
}
```

Use constructor injection.

Avoid service locator patterns.

---

## 11. Controllers

### 11.1 MarketController

```text
GET /api/market
```

Depends on:

```text
GetMarketUseCase
```

### 11.2 PortfolioController

```text
GET /api/portfolio
```

Depends on:

```text
GetPortfolioUseCase
```

### 11.3 TradingController

```text
POST /api/quote
POST /api/trade
```

Depends on:

```text
GetQuoteUseCase
ExecuteTradeUseCase
```

Controllers should:

- validate transport DTOs;
- call use cases;
- map results to response DTOs;
- return no domain entities directly.

---

## 12. DTO and mapping policy

Transport DTOs are distinct from domain types.

Reasons:

- Swagger metadata;
- transport validation;
- stable public contract;
- prevention of domain leakage.

Mapping should remain explicit and small.

Avoid generic automapper libraries.

---

## 13. Validation pipeline

The application must configure a global `ValidationPipe` with:

```text
whitelist = true
forbidNonWhitelisted = true
transform = true
```

A custom exception factory must normalize validation errors into:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Request validation failed.",
  "details": []
}
```

Domain validation remains defensive even when transport validation exists.

---

## 14. Error mapping

A global exception filter maps known errors:

```text
InvalidSharesError          → 400
InvalidOutcomeError         → 400
MarketClosedError           → 409
StaleQuoteError             → 409
InsufficientCollateralError → 422
```

Unexpected errors map to:

```text
500 INTERNAL_ERROR
```

No stack traces are returned.

Known errors should be logged at appropriate levels without excessive noise.

---

## 15. Swagger and OpenAPI

### 15.1 Runtime Swagger

Swagger UI is mounted at:

```text
/api/docs
```

### 15.2 OpenAPI generation

`openapi.ts` must bootstrap the Nest application context, create the Swagger document, write:

```text
openapi/openapi.json
```

and exit without starting an HTTP listener.

### 15.3 Documentation requirements

Every endpoint must define:

- tag;
- summary;
- request DTO;
- success response;
- error responses;
- example payloads.

---

## 16. Configuration

Approved environment variables:

```text
BACKEND_PORT=3000
FRONTEND_ORIGIN=http://localhost:4200
```

Configuration must be validated at startup.

No secrets are required.

---

## 17. Logging

Use NestJS logger or a minimal structured logger.

Required log events:

- application startup;
- stale quote rejection;
- insufficient collateral rejection;
- unexpected error;
- failed trade execution.

Avoid logging full request bodies by default.

---

## 18. Testing strategy within backend architecture

### 18.1 Domain tests

Required:

- LMSR unit tests;
- value object validation;
- aggregate invariants where useful.

### 18.2 Application tests

Required minimal tests:

- quote does not mutate state;
- trade updates market and portfolio;
- quote and immediate trade agree;
- stale quote does not mutate state;
- insufficient collateral does not mutate state;
- concurrent trade execution does not corrupt state.

### 18.3 Presentation tests

Only add lightweight controller or e2e tests where needed to verify:

- validation response shape;
- status-code mapping;
- Swagger/OpenAPI generation.

Do not create a large HTTP test suite.

---

## 19. Dependency rules

The following dependency direction is allowed:

```text
presentation
  → application
  → domain

infrastructure
  → domain
```

The following are prohibited:

```text
domain → NestJS
domain → infrastructure
domain → presentation
application → presentation
```

Nx project boundaries should enforce these rules where practical without creating excessive configuration.

---

## 20. Explicitly prohibited architecture

Do not introduce:

- CQRS module;
- command bus;
- query bus;
- event bus;
- domain events;
- outbox;
- saga;
- generic repository;
- unit of work abstraction;
- database transaction abstraction;
- microservices;
- extra NestJS modules without a real boundary;
- GraphQL;
- WebSockets;
- background queues.

---

## 21. Backend definition of done

The backend architecture is complete when:

- one cohesive `MarketModule` exists;
- all four use cases are implemented;
- LMSR logic is pure and isolated;
- controllers are thin;
- repositories are in-memory and abstracted;
- trade execution is atomic;
- stale quote protection works;
- validation is normalized;
- errors are mapped consistently;
- Swagger UI works;
- OpenAPI file generation works;
- backend tests pass;
- lint, typecheck, and build pass.
