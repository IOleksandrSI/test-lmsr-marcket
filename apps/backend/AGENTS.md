# Backend AGENTS.md

## Scope

These instructions apply to `apps/backend/**`.

Read the root `AGENTS.md` and relevant approved documents before editing.

## Required architecture

- NestJS with Express.
- One cohesive `MarketModule`.
- Layers: `domain`, `application`, `infrastructure`, `presentation`.
- Required use cases:
  - `GetMarketUseCase`
  - `GetPortfolioUseCase`
  - `GetQuoteUseCase`
  - `ExecuteTradeUseCase`
- Repository abstractions with in-memory implementations.
- Atomic trade execution through an in-process lock.
- Thin controllers.
- Swagger/OpenAPI DTOs and examples.

## Domain constraints

- LMSR pricing must remain pure and independent of NestJS.
- Use `b = 100`.
- Use stable log-sum-exp and stable probability calculation.
- Never calculate authoritative trade cost as `spotPrice * shares`.
- Never round inside domain calculations.
- Quote and trade must use one shared pricing path.
- Failed trades must not mutate market, portfolio, or version.

## Forbidden backend patterns

Do not add:

- CQRS package;
- command or query bus;
- event bus;
- domain events;
- generic repository;
- ORM or database;
- background jobs;
- WebSockets;
- authentication;
- blockchain integration.

## Validation

Use a global `ValidationPipe` with:

```text
whitelist = true
forbidNonWhitelisted = true
transform = true
```

Normalize errors to the approved API contract.

## Testing

Use Jest.

Prioritize:

- LMSR golden vector;
- numerical invariants;
- quote non-mutation;
- quote/trade agreement;
- stale quote;
- insufficient collateral;
- concurrency;
- atomic failure behavior.

## Validation commands

Run relevant Nx targets and stop on failure:

```bash
pnpm nx lint backend
pnpm nx typecheck backend
pnpm nx test backend
pnpm nx build backend
```
