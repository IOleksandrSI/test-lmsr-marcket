# Testing Strategy — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `09-testing-strategy.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Purpose

This document defines the testing strategy for the LMSR Market project.

The goal is to provide enough coverage to prove:

- LMSR mathematics are correct;
- pricing remains numerically stable;
- quote and trade agree;
- failed trades do not mutate state;
- stale quotes are rejected;
- frontend behavior matches the approved UX;
- the project remains small and reviewable.

The strategy intentionally avoids broad test volume that does not improve confidence in the core task.

---

## 3. Testing principles

Tests must be:

- deterministic;
- isolated;
- fast;
- readable;
- focused on observable behavior;
- independent of external services;
- free of random or time-dependent behavior unless explicitly controlled.

The most important test surface is the pure LMSR pricing module.

---

## 4. Test layers

The project uses four focused test layers:

1. domain unit tests;
2. application use-case tests;
3. minimal HTTP contract tests;
4. minimal frontend component tests.

No end-to-end browser suite is required.

---

## 5. Backend test tooling

Backend tests use:

- Jest;
- NestJS testing utilities only where needed;
- Supertest only for minimal HTTP contract validation.

No alternative backend test runner is required.

---

## 6. Frontend test tooling

Frontend tests use:

- Vitest;
- React Testing Library;
- user-event where useful;
- mocked generated API hooks or mocked network layer.

No Playwright or Cypress is required.

---

## 7. Domain unit tests

### 7.1 LMSR pricing tests

The LMSR module must have the strongest test coverage in the repository.

Required cases:

1. initial prices equal `0.5` and `0.5`;
2. `pYes + pNo ≈ 1`;
3. golden vector for `10 YES`;
4. symmetry vector for `10 NO`;
5. buying YES increases `pYes`;
6. buying NO decreases `pYes`;
7. positive buy quantity produces positive cost;
8. average execution price is between `0` and `1`;
9. larger same-direction trade has higher average execution price;
10. quote input is not mutated;
11. repeated calls are deterministic;
12. invalid `b` is rejected;
13. invalid market quantities are rejected;
14. invalid outcome is rejected;
15. zero shares are rejected;
16. negative shares are rejected;
17. decimal shares are rejected;
18. shares above `1000` are rejected;
19. large valid quantities remain finite;
20. cost-function output remains finite;
21. spot-price output remains finite.

### 7.2 Aggregate tests

Add small focused tests only where aggregate behavior is not already covered through use cases.

Market:

- applying YES purchase increments `qYes`;
- applying NO purchase increments `qNo`;
- successful purchase increments version;
- closed market rejects trade.

Portfolio:

- applying purchase subtracts collateral;
- selected holding increases;
- insufficient collateral is rejected;
- payout values match holdings.

### 7.3 Value-object tests

Test only meaningful validation behavior:

- `Shares`;
- `Collateral`;
- `MarketVersion`;
- `Outcome`.

Avoid one test file per trivial primitive wrapper if the same confidence can be achieved through aggregate or pricing tests.

---

## 8. Golden vector

The explicit golden vector must be stored as constants in the test.

Input:

```text
b = 100
qYes = 0
qNo = 0
outcome = YES
shares = 10
```

Expected:

```text
cost = 5.124947951362557
avgPrice = 0.5124947951362557
priceImpact = 2.4989590272511464
newPriceYes = 0.52497918747894
```

The test must not calculate expected values by calling the same production function.

Assertions use tolerance-based comparisons.

---

## 9. Application use-case tests

### 9.1 GetMarketUseCase

Required:

- returns current market state;
- returns current LMSR prices;
- does not mutate market.

### 9.2 GetPortfolioUseCase

Required:

- returns current portfolio;
- returns backend-calculated payout values;
- does not mutate portfolio.

### 9.3 GetQuoteUseCase

Required:

- returns quote and current market version;
- does not mutate market;
- does not mutate portfolio;
- returns quote even when portfolio balance would be insufficient;
- uses current market state.

### 9.4 ExecuteTradeUseCase

Required:

1. successful YES trade updates market and portfolio;
2. successful NO trade updates market and portfolio;
3. quote and immediate trade agree for unchanged state;
4. stale version returns `StaleQuoteError`;
5. stale trade does not mutate state;
6. insufficient collateral returns `InsufficientCollateralError`;
7. insufficient-collateral failure does not mutate state;
8. market version increments only on success;
9. lock is released after failure;
10. concurrent trades do not overwrite each other or corrupt quantities.

---

## 10. Concurrency test

A focused concurrency test must execute two trade requests concurrently against the same initial state.

The test must prove:

- both executions are serialized;
- each trade observes a valid market version flow;
- no partial or lost update occurs;
- final market quantities and portfolio holdings are consistent;
- market version reflects the number of successful trades.

The exact expected result depends on whether both requests use the same version.

Recommended scenario:

- both requests start with version `0`;
- one succeeds;
- the other fails with `StaleQuoteError`;
- final version is `1`;
- exactly one trade affects state.

This directly validates the approved stale-quote model.

---

## 11. Repository tests

In-memory repositories need only minimal tests:

- initialize approved default state;
- return isolated copies;
- save complete aggregate state;
- do not expose mutable internal references.

Do not build a generic repository test suite.

---

## 12. HTTP contract tests

Use NestJS testing module and Supertest only for high-value contract checks.

Required minimal cases:

1. `GET /api/market` returns approved shape;
2. `GET /api/portfolio` returns approved shape;
3. valid quote request returns approved shape;
4. invalid shares return normalized `400`;
5. stale trade returns normalized `409`;
6. insufficient collateral returns normalized `422`;
7. unexpected error returns safe `500`.

These tests validate:

- routing;
- DTO validation;
- exception mapping;
- response shape.

They do not need to duplicate all domain scenarios.

---

## 13. OpenAPI generation test

The project must verify that OpenAPI generation:

- completes successfully;
- writes `openapi/openapi.json`;
- includes all four required endpoints;
- includes request and response schemas;
- includes error schemas;
- remains valid input for Orval.

This may be implemented as:

- a dedicated script assertion; or
- a CI validation command.

A large snapshot of the entire OpenAPI file is not required.

---

## 14. Orval generation validation

The test/validation pipeline must verify:

- `pnpm generate:api` succeeds;
- generated output exists;
- generated code typechecks;
- frontend imports generated hooks and models.

Generated code does not require direct unit tests.

---

## 15. Frontend component tests

### 15.1 Trade form validation

Required:

- empty shares disables quote/trade;
- zero shares shows validation;
- decimal shares show validation;
- value above `1000` shows validation;
- valid integer enables quote flow.

### 15.2 Quote display

Required:

- loading state is shown;
- successful quote displays cost;
- successful quote displays average price;
- successful quote displays price impact;
- successful quote displays resulting YES probability;
- stale previous quote is not shown during a new request.

### 15.3 Insufficient collateral

Required:

- quote remains visible;
- warning is displayed;
- confirm button is disabled.

### 15.4 Successful trade

Required:

- confirmation dialog opens;
- trade mutation receives outcome, shares, and market version;
- success toast is shown;
- input is cleared;
- market and portfolio queries are invalidated.

### 15.5 Stale quote

Required:

- stale response closes dialog;
- stale toast is shown;
- market and quote are refreshed;
- user must confirm again.

### 15.6 Initial loading and error

Required minimal checks:

- skeleton appears during initial load;
- retry action appears on market or portfolio failure.

---

## 16. Mocking policy

Prefer mocking at architectural boundaries.

Allowed:

- repository mocks in use-case tests;
- generated API hook mocks in component tests;
- Axios or MSW-style network mock if simpler for integration behavior.

Avoid:

- mocking pure LMSR functions in use-case tests where quote correctness is relevant;
- mocking internal component implementation details;
- excessive snapshots.

---

## 17. Snapshot policy

Snapshots are not required.

Use explicit assertions for:

- numerical values;
- error codes;
- response fields;
- UI text;
- button states.

A small stable snapshot may be used only if it improves readability and is not brittle.

---

## 18. Coverage policy

No formal repository-wide percentage threshold is required.

The LMSR module must have comprehensive behavior coverage.

Coverage reports may be generated for review, but coverage percentage alone is not a completion criterion.

---

## 19. Test data policy

Use explicit fixtures.

Suggested fixtures:

```text
initial market
initial portfolio
10 YES quote
10 NO quote
insufficient-collateral portfolio
stale market version
```

Avoid random test generation unless fixed and deterministic.

Property-style assertions may be implemented with explicit loops over stable values instead of adding a property-testing dependency.

---

## 20. Floating-point assertion policy

Use tolerance-based assertions.

Approved default:

```text
EPSILON = 1e-10
```

Examples:

```ts
expect(actual).toBeCloseTo(expected, 10);
expect(Math.abs(pYes + pNo - 1)).toBeLessThan(EPSILON);
```

Never use strict equality for calculated LMSR values.

---

## 21. Test command structure

Required commands:

```bash
pnpm test
pnpm nx test backend
pnpm nx test frontend
```

Optional focused commands may include:

```bash
pnpm nx test backend --testPathPattern=lmsr
pnpm nx test frontend --watch
```

The exact command aliases may differ, but root-level execution must remain simple.

---

## 22. Quality-gate order

Recommended validation order:

```text
1. generate:openapi
2. generate:api
3. lint
4. typecheck
5. test
6. build
```

This catches stale generated contracts before frontend type checking.

---

## 23. CI expectations

A lightweight CI workflow should run:

```text
pnpm install --frozen-lockfile
pnpm generate:openapi
pnpm generate:api
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

CI configuration is optional if time is constrained, but all commands must work locally.

---

## 24. Out of scope

The testing strategy does not require:

- browser end-to-end tests;
- load tests;
- soak tests;
- chaos testing;
- security penetration tests;
- database integration tests;
- blockchain integration tests;
- visual regression tests;
- large snapshot suites.

---

## 25. Definition of done

Testing is complete when:

- LMSR golden vector passes;
- LMSR edge cases pass;
- quote/trade consistency is proven;
- atomic failure behavior is proven;
- stale quote behavior is proven;
- concurrency behavior is proven;
- minimal HTTP contracts are validated;
- frontend critical interactions are covered;
- OpenAPI generation succeeds;
- Orval generation succeeds;
- all test commands pass deterministically.
