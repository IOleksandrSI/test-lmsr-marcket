# Domain Model — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `03-domain-model.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Purpose

This document defines the domain model for the LMSR Market application.

The model is intentionally small. It uses DDD concepts only where they improve correctness, naming, and separation of concerns.

The domain must represent:

- one binary prediction market;
- one demo portfolio;
- LMSR-based pricing;
- buy-only trading;
- optimistic concurrency through market versioning;
- atomic updates across market and portfolio state.

---

## 3. Domain boundaries

The backend is a modular monolith with one cohesive market feature.

The domain is split into:

- `Market` aggregate;
- `Portfolio` aggregate;
- pure LMSR pricing service/module;
- value objects;
- domain errors.

No additional bounded contexts are introduced.

---

## 4. Market aggregate

### 4.1 Responsibility

`Market` is an aggregate root responsible for:

- market identity and question;
- LMSR liquidity parameter;
- outstanding YES quantity;
- outstanding NO quantity;
- market status;
- market version;
- applying a validated trade result;
- preserving market invariants.

### 4.2 State

```ts
type MarketState = {
  id: string;
  question: string;
  b: number;
  qYes: number;
  qNo: number;
  status: MarketStatus;
  version: number;
};
```

Initial state:

```text
id = "btc-above-100k-2026"
question = "Will BTC close above $100,000 on 31 Dec 2026?"
b = 100
qYes = 0
qNo = 0
status = OPEN
version = 0
```

### 4.3 Invariants

The aggregate must preserve:

```text
b > 0
qYes >= 0
qNo >= 0
version >= 0
status = OPEN for trade execution
```

Because the initial scope is buy-only, outstanding quantities never decrease.

### 4.4 Behavior

The aggregate may expose behavior similar to:

```ts
market.assertOpen();
market.assertVersion(expectedVersion);
market.applyPurchase(outcome, shares);
```

`applyPurchase` must:

- increment `qYes` or `qNo`;
- increment `version`;
- never calculate price;
- never access repositories;
- never validate portfolio collateral.

Pricing remains in the pure LMSR module.

---

## 5. Portfolio aggregate

### 5.1 Responsibility

`Portfolio` is an aggregate root responsible for:

- collateral balance;
- YES share holdings;
- NO share holdings;
- applying a completed purchase;
- preserving portfolio invariants;
- exposing potential payout values.

### 5.2 State

```ts
type PortfolioState = {
  collateral: number;
  yesShares: number;
  noShares: number;
};
```

Initial state:

```text
collateral = 1000
yesShares = 0
noShares = 0
```

### 5.3 Invariants

```text
collateral >= 0 within approved epsilon
yesShares >= 0
noShares >= 0
```

### 5.4 Behavior

The aggregate may expose:

```ts
portfolio.assertCanAfford(cost);
portfolio.applyPurchase(outcome, shares, cost);
portfolio.getPayoutIfYes();
portfolio.getPayoutIfNo();
```

Definitions:

```text
payoutIfYes = yesShares
payoutIfNo = noShares
```

`applyPurchase` must:

- subtract trade cost;
- increment selected holdings;
- prevent negative collateral beyond floating-point tolerance.

The portfolio does not track:

- trade history;
- lots;
- cost basis;
- average historical purchase price;
- realized or unrealized profit.

---

## 6. Trade

### 6.1 Role in the model

`Trade` is not a persisted entity in the initial implementation.

It exists as an application-level execution result.

Suggested shape:

```ts
type ExecutedTrade = {
  outcome: Outcome;
  shares: number;
  quote: TradeQuote;
  market: MarketState;
  portfolio: PortfolioState;
};
```

No trade identifier or history is required.

---

## 7. LMSR pricing module

### 7.1 Responsibility

The LMSR module is a pure domain service.

It is responsible for:

- cost function;
- spot prices;
- quote calculation;
- numerical stability;
- price impact;
- resulting YES probability.

It is not responsible for:

- HTTP;
- state mutation;
- repository access;
- balance validation;
- locking;
- stale quote handling.

### 7.2 Input model

```ts
type LmsrState = {
  b: number;
  qYes: number;
  qNo: number;
};

type QuoteInput = {
  state: LmsrState;
  outcome: Outcome;
  shares: Shares;
};
```

### 7.3 Output model

```ts
type TradeQuote = {
  cost: number;
  avgPrice: number;
  priceImpact: number;
  newPriceYes: number;
};
```

### 7.4 Suggested public API

```ts
calculateCost(state: LmsrState): number;

calculatePrices(state: LmsrState): {
  pYes: number;
  pNo: number;
};

calculateQuote(input: QuoteInput): TradeQuote;
```

All functions must be:

- deterministic;
- side-effect free;
- immutable with respect to inputs;
- independently testable.

---

## 8. Value objects

The model uses only value objects that provide clear validation value.

### 8.1 Outcome

```ts
type Outcome = "YES" | "NO";
```

Responsibilities:

- restrict values to supported outcomes;
- provide explicit domain naming.

### 8.2 Shares

Represents a buy quantity.

Rules:

```text
integer
finite
minimum = 1
maximum = 1000
```

Suggested implementation:

```ts
class Shares {
  static create(value: number): Shares;
  value: number;
}
```

### 8.3 Collateral

Represents the demo user's USDC balance.

Responsibilities:

- hold finite numeric value;
- enforce non-negative state within epsilon;
- support affordability checks;
- avoid rounding inside domain calculations.

### 8.4 MarketVersion

Represents optimistic concurrency version.

Rules:

```text
integer
version >= 0
```

Responsibilities:

- compare expected and current versions;
- prevent accidental use of arbitrary numbers.

### 8.5 Deliberately omitted value objects

No dedicated value objects are required for:

- probability;
- price;
- cost;
- average price;
- price impact;
- market question.

These remain primitive values to keep the implementation small.

---

## 9. Repository boundaries

### 9.1 MarketRepository

```ts
interface MarketRepository {
  get(): Promise<Market>;
  save(market: Market): Promise<void>;
}
```

There is exactly one market, so no generic identifier-based repository API is required.

### 9.2 PortfolioRepository

```ts
interface PortfolioRepository {
  get(): Promise<Portfolio>;
  save(portfolio: Portfolio): Promise<void>;
}
```

There is exactly one demo portfolio.

### 9.3 Constraints

Repositories must not:

- calculate LMSR prices;
- contain business validation;
- depend on controllers;
- expose generic CRUD APIs.

The initial implementation uses in-memory repositories.

---

## 10. Domain errors

The domain defines explicit errors:

```text
InvalidSharesError
InvalidOutcomeError
MarketClosedError
InsufficientCollateralError
StaleQuoteError
```

### 10.1 InvalidSharesError

Raised when shares are:

- non-finite;
- non-integer;
- below `1`;
- above `1000`.

### 10.2 InvalidOutcomeError

Raised when outcome is not `YES` or `NO`.

Transport validation should reject this early, but the domain remains defensive.

### 10.3 MarketClosedError

Raised when attempting to trade a market that is not open.

### 10.4 InsufficientCollateralError

Raised when portfolio collateral is lower than required trade cost beyond the approved epsilon.

### 10.5 StaleQuoteError

Raised when expected market version differs from current market version.

---

## 11. Application orchestration

The application layer coordinates aggregates and infrastructure.

### 11.1 Quote use case

```text
load market
calculate LMSR quote
return quote + current market version
```

It must not mutate state.

### 11.2 Execute trade use case

```text
acquire lock
load market
load portfolio
validate market open
validate expected version
calculate quote
validate collateral
apply market purchase
apply portfolio purchase
save both
release lock
return result
```

The application layer owns orchestration.

The aggregates own their local invariants.

The LMSR module owns pricing math.

---

## 12. Atomicity model

Because state is in memory and there is one process, atomicity is implemented through a serialized critical section.

To prevent partial writes, the execute-trade use case should:

1. clone or reconstruct mutable aggregate state;
2. apply all validations and mutations in memory;
3. save both only after all operations succeed.

A failed operation must not persist either aggregate.

---

## 13. Domain event policy

Domain events are not required.

The following are explicitly out of scope:

- `TradeExecutedEvent`;
- event buses;
- outbox;
- projections;
- asynchronous side effects.

There are no downstream consumers in the task.

---

## 14. Domain service policy

Only one domain service is justified:

```text
LMSR pricing module
```

Other behavior should remain in:

- aggregate methods;
- application use cases;
- repository implementations.

Avoid creating generic manager/service abstractions.

---

## 15. Domain model summary

```text
Market
  owns qYes, qNo, status, version

Portfolio
  owns collateral, yesShares, noShares

LMSR Pricing
  calculates prices and quote

Application Use Cases
  coordinate quote and trade execution

Repositories
  persist in-memory aggregate state

Trade
  returned as execution result, not persisted
```

---

## 16. Out of scope

The domain model does not include:

- User entity;
- authentication;
- multiple portfolios;
- multiple markets;
- Order entity;
- Position entity;
- Trade history entity;
- Wallet;
- blockchain transaction;
- settlement;
- resolution;
- redemption;
- sell orders;
- fees;
- cost-basis accounting;
- historical price series.
