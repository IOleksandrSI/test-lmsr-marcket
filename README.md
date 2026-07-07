# LMSR Market

Small production-structured binary prediction market built around a Logarithmic Market Scoring Rule (LMSR). The app contains one hardcoded market:

```text
Will BTC close above $100,000 on 31 Dec 2026?
```

The demo user can view market probabilities, request live YES/NO buy quotes, confirm a trade, and see updated collateral, holdings, and potential payouts. State is intentionally in-memory and resets when the backend process restarts.

## Prerequisites

- Node.js compatible with the workspace dependencies.
- pnpm.

## Installation

```bash
pnpm install
```

## Local Development

```bash
pnpm dev
```

This starts:

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`
- Swagger UI: `http://localhost:3000/api/docs`

The frontend API client defaults to `http://localhost:3000`. Override it by setting `VITE_API_BASE_URL`.

## Validation Commands

Run tests:

```bash
pnpm test
```

Run lint:

```bash
pnpm lint
```

Run type checking:

```bash
pnpm typecheck
```

Run production builds:

```bash
pnpm build
```

Generate OpenAPI:

```bash
pnpm generate:openapi
```

Generate the Orval API client:

```bash
pnpm generate:api
```

## Repository Structure

```text
apps/
  backend/    NestJS API, domain/application logic, in-memory repositories
  frontend/   React + Vite single-page UI

packages/
  api-client/ Orval-generated models, Axios calls, TanStack Query hooks, Zod schemas

docs/         Approved requirements, architecture notes, task definitions, status
openapi/      Generated OpenAPI JSON
```

## API Overview

All API routes are under `/api`.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/market` | Current market state and backend-calculated probabilities |
| `GET` | `/api/portfolio` | Demo portfolio collateral, holdings, and payout fields |
| `POST` | `/api/quote` | Dry-run LMSR quote; does not mutate state |
| `POST` | `/api/trade` | Executes a buy trade when version and collateral checks pass |

Errors use the approved shape:

```json
{
  "code": "QUOTE_STALE",
  "message": "Market price changed. Review the updated quote and confirm again."
}
```

Validation errors may include field-level `details`.

## LMSR Pricing

The market uses a fixed liquidity parameter:

```text
b = 100
```

Initial quantities are:

```text
qYes = 0
qNo = 0
```

### Cost Function

The LMSR cost function is:

```text
C(qYes, qNo) = b * ln(exp(qYes / b) + exp(qNo / b))
```

Trade cost is always calculated as a cost-function difference:

```text
cost = C(after) - C(before)
```

The backend never treats `spotPrice * shares` as authoritative trade cost.

### Stable Log-Sum-Exp

The backend uses a numerically stable log-sum-exp form:

```text
m = max(qYes / b, qNo / b)
C = b * (m + ln(exp(qYes / b - m) + exp(qNo / b - m)))
```

### Spot Probabilities

Spot probabilities use a branch-stable logistic calculation based on:

```text
difference = (qYes - qNo) / b
```

The API returns:

```text
pYes
pNo = 1 - pYes
```

The frontend displays these backend-provided values and does not duplicate LMSR pricing formulas.

### Golden Example

Initial state, buying `10 YES`:

```json
{
  "cost": 5.124947951362557,
  "avgPrice": 0.5124947951362557,
  "priceImpact": 2.4989590272511464,
  "newPriceYes": 0.52497918747894,
  "marketVersion": 0
}
```

### Price Impact

Price impact is:

```text
((avgPrice - currentOutcomePrice) / currentOutcomePrice) * 100
```

For a YES buy, `currentOutcomePrice = pYes`. For a NO buy, `currentOutcomePrice = pNo`.

### Rounding Strategy

Domain and API calculations keep full JavaScript `number` precision. Formatting and rounding are only done in the frontend display layer.

## State and Concurrency

The backend uses in-memory repositories for one market and one demo portfolio. Restarting the backend resets:

```text
qYes = 0
qNo = 0
marketVersion = 0
collateral = 1000
yesShares = 0
noShares = 0
```

Trades use optimistic concurrency through `marketVersion`. A quote returns the current version, and trade execution requires the submitted version to match the current market version.

An in-process serialized lock protects the trade critical section:

```text
load state
validate version
calculate quote
validate collateral
mutate isolated aggregates
save market and portfolio
increment version
```

This protects a single Node.js process. Distributed locking is intentionally out of scope.

## Validation and Errors

Backend DTO validation rejects malformed requests and unknown fields. Domain validation remains defensive.

Important error mappings:

| Code | Status |
|---|---:|
| `VALIDATION_ERROR` | 400 |
| `INVALID_OUTCOME` | 400 |
| `INVALID_SHARES` | 400 |
| `MARKET_CLOSED` | 409 |
| `QUOTE_STALE` | 409 |
| `INSUFFICIENT_COLLATERAL` | 422 |
| `INTERNAL_ERROR` | 500 |

On `QUOTE_STALE`, the frontend closes the confirmation dialog, refreshes market and portfolio data, refreshes the quote, shows a toast, and requires explicit confirmation again.

## Trade-Offs

- In-memory persistence keeps the implementation reviewable and deterministic.
- JavaScript `number` is used because the task prioritizes LMSR correctness and scope control over decimal-accounting infrastructure.
- The API client is generated from OpenAPI with Orval to avoid a parallel handwritten contract layer.
- The UI uses a small local component surface instead of adding routing, global state, charts, authentication, or persistence.

## Limitations

- One hardcoded market.
- One demo user.
- Buy-only flow.
- No market resolution or redemption.
- No authentication.
- No database or ORM.
- No trade history or cost basis.
- No historical charts.
- No WebSockets.
- In-process locking only; not safe for multi-process distributed writes.

## Future Improvements

- Persistent storage with transactional guarantees.
- Multiple markets and users.
- Market resolution and redemption.
- Decimal accounting if real-money precision becomes a requirement.
- Browser end-to-end tests for the full UI confirmation flow.
- Deployment configuration.

## AI-Assisted Development Disclosure

This project was implemented with AI assistance following the approved task documents in `docs/`. The generated OpenAPI and Orval client files are produced by repository commands, not handwritten.
