# API Contract — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `05-api-contract.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. API overview

The backend exposes a small REST API under:

```text
/api
```

Swagger UI is available at:

```text
/api/docs
```

The API has no URL versioning.

All payload fields use `camelCase`.

The backend is the single source of truth for:

- market probabilities;
- LMSR pricing;
- average price;
- price impact;
- trade validation;
- portfolio balance;
- market and portfolio mutation.

---

## 3. General conventions

### 3.1 Content type

Requests and responses use:

```http
Content-Type: application/json
```

### 3.2 Numeric values

The API returns full-precision JavaScript numbers.

The backend must not round domain values for transport.

The frontend is responsible only for display formatting.

### 3.3 Success responses

Successful responses use HTTP `200 OK`.

### 3.4 Error responses

Errors use a consistent structure:

```json
{
  "code": "INSUFFICIENT_COLLATERAL",
  "message": "You do not have enough USDC for this trade."
}
```

Validation failures may include:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Request validation failed.",
  "details": [
    {
      "field": "shares",
      "message": "shares must be an integer between 1 and 1000"
    }
  ]
}
```

### 3.5 Error status mapping

| Error code | HTTP status |
|---|---:|
| `VALIDATION_ERROR` | 400 |
| `INVALID_OUTCOME` | 400 |
| `INVALID_SHARES` | 400 |
| `MARKET_CLOSED` | 409 |
| `QUOTE_STALE` | 409 |
| `INSUFFICIENT_COLLATERAL` | 422 |
| `INTERNAL_ERROR` | 500 |

---

## 4. Shared types

### 4.1 Outcome

```ts
type Outcome = "YES" | "NO";
```

### 4.2 Market status

```ts
type MarketStatus = "OPEN";
```

The domain may support future statuses internally, but the current API exposes only `OPEN`.

### 4.3 Trade request

```ts
type QuoteRequest = {
  outcome: Outcome;
  shares: number;
};

type TradeRequest = {
  outcome: Outcome;
  shares: number;
  marketVersion: number;
};
```

### 4.4 Quote response

```ts
type QuoteResponse = {
  cost: number;
  avgPrice: number;
  priceImpact: number;
  newPriceYes: number;
  marketVersion: number;
};
```

### 4.5 Market response

```ts
type MarketResponse = {
  question: string;
  b: number;
  qYes: number;
  qNo: number;
  pYes: number;
  pNo: number;
  status: MarketStatus;
  marketVersion: number;
};
```

### 4.6 Portfolio response

```ts
type PortfolioResponse = {
  collateral: number;
  yesShares: number;
  noShares: number;
  payoutIfYes: number;
  payoutIfNo: number;
};
```

### 4.7 Trade response

```ts
type TradeResponse = {
  quote: QuoteResponse;
  market: MarketResponse;
  portfolio: PortfolioResponse;
};
```

---

## 5. GET `/api/market`

Returns the current market state.

### 5.1 Request

No request body.

### 5.2 Response

```json
{
  "question": "Will BTC close above $100,000 on 31 Dec 2026?",
  "b": 100,
  "qYes": 0,
  "qNo": 0,
  "pYes": 0.5,
  "pNo": 0.5,
  "status": "OPEN",
  "marketVersion": 0
}
```

### 5.3 Response rules

- `pYes + pNo ≈ 1`
- `qYes >= 0`
- `qNo >= 0`
- `marketVersion >= 0`
- `b = 100`

### 5.4 Swagger metadata

- Summary: `Get current market`
- Response DTO: `MarketResponseDto`
- Tags: `Market`

---

## 6. GET `/api/portfolio`

Returns the current demo portfolio.

### 6.1 Request

No request body.

### 6.2 Response

```json
{
  "collateral": 1000,
  "yesShares": 0,
  "noShares": 0,
  "payoutIfYes": 0,
  "payoutIfNo": 0
}
```

### 6.3 Response rules

```text
payoutIfYes = yesShares
payoutIfNo = noShares
collateral >= 0 within approved epsilon
```

### 6.4 Swagger metadata

- Summary: `Get demo portfolio`
- Response DTO: `PortfolioResponseDto`
- Tags: `Portfolio`

---

## 7. POST `/api/quote`

Calculates a dry-run quote without changing state.

### 7.1 Request

```json
{
  "outcome": "YES",
  "shares": 10
}
```

### 7.2 Validation

`outcome`:

```text
required
enum: YES | NO
```

`shares`:

```text
required
number
finite
integer
minimum: 1
maximum: 1000
```

### 7.3 Response

```json
{
  "cost": 5.124947951362557,
  "avgPrice": 0.5124947951362557,
  "priceImpact": 2.4989590272511464,
  "newPriceYes": 0.52497918747894,
  "marketVersion": 0
}
```

### 7.4 Behavior

The endpoint must:

- read current market state;
- calculate quote using the pure LMSR module;
- return current `marketVersion`;
- not mutate market;
- not mutate portfolio;
- not reject due to insufficient collateral.

### 7.5 Validation error example

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Request validation failed.",
  "details": [
    {
      "field": "shares",
      "message": "shares must be an integer between 1 and 1000"
    }
  ]
}
```

### 7.6 Swagger metadata

- Summary: `Get live trade quote`
- Request DTO: `QuoteRequestDto`
- Response DTO: `QuoteResponseDto`
- Tags: `Trading`

---

## 8. POST `/api/trade`

Executes a buy trade.

### 8.1 Request

```json
{
  "outcome": "YES",
  "shares": 10,
  "marketVersion": 0
}
```

### 8.2 Validation

`outcome`:

```text
required
enum: YES | NO
```

`shares`:

```text
required
number
finite
integer
minimum: 1
maximum: 1000
```

`marketVersion`:

```text
required
number
finite
integer
minimum: 0
```

### 8.3 Success response

```json
{
  "quote": {
    "cost": 5.124947951362557,
    "avgPrice": 0.5124947951362557,
    "priceImpact": 2.4989590272511464,
    "newPriceYes": 0.52497918747894,
    "marketVersion": 0
  },
  "market": {
    "question": "Will BTC close above $100,000 on 31 Dec 2026?",
    "b": 100,
    "qYes": 10,
    "qNo": 0,
    "pYes": 0.52497918747894,
    "pNo": 0.47502081252106,
    "status": "OPEN",
    "marketVersion": 1
  },
  "portfolio": {
    "collateral": 994.8750520486374,
    "yesShares": 10,
    "noShares": 0,
    "payoutIfYes": 10,
    "payoutIfNo": 0
  }
}
```

### 8.4 Execution rules

The endpoint must:

1. validate request;
2. enter the in-process critical section;
3. load market and portfolio;
4. verify market is open;
5. verify `marketVersion`;
6. calculate quote using the same function as `/api/quote`;
7. verify sufficient collateral;
8. update market;
9. update portfolio;
10. increment market version;
11. persist both states;
12. return executed quote, market, and portfolio.

### 8.5 Quote agreement

For an unchanged state:

```text
POST /api/quote result
==
POST /api/trade response.quote
```

### 8.6 Stale quote response

HTTP status:

```text
409 Conflict
```

Response:

```json
{
  "code": "QUOTE_STALE",
  "message": "Market price changed. Review the updated quote and confirm again."
}
```

No state changes are allowed.

### 8.7 Insufficient collateral response

HTTP status:

```text
422 Unprocessable Entity
```

Response:

```json
{
  "code": "INSUFFICIENT_COLLATERAL",
  "message": "You do not have enough USDC for this trade."
}
```

No state changes are allowed.

### 8.8 Swagger metadata

- Summary: `Execute trade`
- Request DTO: `TradeRequestDto`
- Response DTO: `TradeResponseDto`
- Tags: `Trading`

---

## 9. DTO requirements

NestJS DTOs must use:

- `class-validator` for transport validation;
- `class-transformer` where needed;
- `@nestjs/swagger` decorators for schema generation.

Example request DTO:

```ts
export class QuoteRequestDto {
  @ApiProperty({ enum: ["YES", "NO"], example: "YES" })
  @IsEnum(["YES", "NO"])
  outcome!: Outcome;

  @ApiProperty({ minimum: 1, maximum: 1000, example: 10 })
  @IsInt()
  @Min(1)
  @Max(1000)
  shares!: number;
}
```

The exact enum decorator implementation may use a real TypeScript enum if required by Swagger generation.

DTO validation must not replace domain validation.

---

## 10. OpenAPI generation

The backend must generate an OpenAPI document to:

```text
openapi/openapi.json
```

Generation must be available through:

```bash
pnpm generate:openapi
```

The command must:

1. bootstrap the NestJS application without starting the HTTP listener;
2. create the Swagger document;
3. write deterministic JSON output;
4. exit successfully.

The generated document is the source for Orval.

---

## 11. Orval contract generation

Orval reads:

```text
openapi/openapi.json
```

Generated code is written to:

```text
packages/api-client/src/generated
```

Generation command:

```bash
pnpm generate:api
```

The generated output should include:

- Axios client;
- TanStack Query hooks;
- TypeScript models;
- Zod schemas where supported by the selected configuration.

Generated files are committed and must not be edited manually.

---

## 12. Frontend integration rules

The frontend must use generated client code for all API access.

Manual Axios calls for these endpoints are not allowed unless required as a thin shared Axios instance or mutator used by Orval.

The frontend may provide:

- a configured Axios instance;
- base URL;
- common error normalization;
- cancellation support.

The frontend must not duplicate request or response types manually.

---

## 13. CORS

The backend must allow only the configured frontend origin.

Default:

```text
http://localhost:4200
```

Configuration key:

```text
FRONTEND_ORIGIN
```

---

## 14. API error handling

### 14.1 Known domain errors

Known domain and application errors must be mapped explicitly.

### 14.2 Unexpected errors

Unexpected errors return:

```json
{
  "code": "INTERNAL_ERROR",
  "message": "Something went wrong. Please try again."
}
```

HTTP status:

```text
500 Internal Server Error
```

No stack trace is returned.

### 14.3 Validation error normalization

NestJS validation errors must be transformed into the approved error response instead of returning the default framework error format.

---

## 15. API invariants

The API implementation must preserve:

```text
pYes + pNo ≈ 1
quote does not mutate state
trade quote uses the same pricing logic as quote endpoint
failed trade does not mutate state
marketVersion increments only after successful trade
portfolio payout fields match holdings
```

---

## 16. Explicitly excluded endpoints

Do not implement:

```text
POST /api/reset
POST /api/resolve
POST /api/redeem
POST /api/sell
GET  /api/trades
GET  /api/markets
```

No authentication or user-scoped routes are required.

---

## 17. Acceptance checklist

The API contract is satisfied when:

- all four required endpoints exist;
- Swagger documents every endpoint;
- all request and response DTOs are represented in OpenAPI;
- examples are present;
- validation is authoritative;
- `/api/quote` does not mutate state;
- `/api/trade` is atomic;
- stale version returns `409`;
- insufficient collateral returns `422`;
- OpenAPI generation succeeds;
- Orval generation succeeds;
- frontend consumes the generated API client.
