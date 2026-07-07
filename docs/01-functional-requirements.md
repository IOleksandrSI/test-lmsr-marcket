# Functional Requirements — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `01-functional-requirements.md`
- **Source of truth:** Original technical task and approved `00-project-brief.md`

---

## 2. Functional objective

The application must provide a minimal single-market prediction market flow in which one demo user can:

1. view the current market state;
2. view current YES and NO implied probabilities;
3. request a live quote for buying YES or NO shares;
4. review the quote before execution;
5. confirm the trade;
6. receive updated market and portfolio state;
7. view current holdings, remaining collateral, and potential payout.

The implementation must remain intentionally small and must not introduce business capabilities outside the approved scope.

---

## 3. Market

### 3.1 Market definition

The application contains exactly one hardcoded market:

> **Will BTC close above $100,000 on 31 Dec 2026?**

Supported outcomes:

```text
YES
NO
```

Initial state:

```text
b = 100
qYes = 0
qNo = 0
status = OPEN
marketVersion = 0
```

### 3.2 Market behavior

The market must expose:

- question;
- liquidity parameter `b`;
- outstanding YES quantity;
- outstanding NO quantity;
- current YES price;
- current NO price;
- status;
- market version.

The frontend must display YES and NO as percentages.

The current market probability visualization must be rendered from backend values only.

---

## 4. Portfolio

### 4.1 Initial portfolio

The single demo user starts with:

```text
collateral = 1000.00 USDC
yesShares = 0
noShares = 0
```

### 4.2 Portfolio response

The backend must return:

```json
{
  "collateral": 1000,
  "yesShares": 0,
  "noShares": 0,
  "payoutIfYes": 0,
  "payoutIfNo": 0
}
```

Definitions:

```text
payoutIfYes = yesShares
payoutIfNo = noShares
```

The payout values are returned by the backend to keep the frontend simple.

The application does not calculate:

- realized profit;
- unrealized profit;
- historical average acquisition price;
- lot-level cost basis;
- portfolio mark-to-market value.

---

## 5. Quote flow

### 5.1 Quote request

The user selects an outcome and enters an integer number of shares.

Request:

```json
{
  "outcome": "YES",
  "shares": 10
}
```

Validation rules:

```text
outcome ∈ {YES, NO}
shares must be an integer
shares >= 1
shares <= 1000
shares must be finite
```

### 5.2 Quote response

The backend returns:

```json
{
  "cost": 5.124947951,
  "avgPrice": 0.5124947951,
  "priceImpact": 2.49895902,
  "newPriceYes": 0.5249791875,
  "marketVersion": 0
}
```

Definitions:

```text
avgPrice = cost / shares

priceImpact =
  ((avgPrice - currentOutcomePrice) / currentOutcomePrice) × 100
```

For a YES trade:

```text
currentOutcomePrice = pYes
```

For a NO trade:

```text
currentOutcomePrice = pNo
```

`newPriceYes` is returned for both YES and NO quotes.

### 5.3 Quote behavior

The quote endpoint:

- must not mutate market state;
- must not mutate portfolio state;
- must use the same pricing logic as trade execution;
- must return deterministic output for the same state and request;
- may return a valid quote even when the current portfolio balance is insufficient.

Insufficient collateral blocks execution, not quote generation.

---

## 6. Trade flow

### 6.1 Trade request

The trade request contains:

```json
{
  "outcome": "YES",
  "shares": 10,
  "marketVersion": 0
}
```

The client does not send quoted cost as an authority.

### 6.2 Trade execution

The backend must perform the trade atomically:

1. validate request;
2. acquire the in-process trade lock;
3. read current market and portfolio state;
4. verify that `marketVersion` matches the current version;
5. calculate the quote using the shared pricing function;
6. verify sufficient collateral;
7. update market quantities;
8. subtract cost from collateral;
9. add purchased shares to the selected holding;
10. increment `marketVersion`;
11. persist both market and portfolio changes;
12. return executed quote, market, and portfolio.

### 6.3 Trade response

Response shape:

```json
{
  "quote": {
    "cost": 5.124947951,
    "avgPrice": 0.5124947951,
    "priceImpact": 2.49895902,
    "newPriceYes": 0.5249791875,
    "marketVersion": 0
  },
  "market": {
    "question": "Will BTC close above $100,000 on 31 Dec 2026?",
    "b": 100,
    "qYes": 10,
    "qNo": 0,
    "pYes": 0.5249791875,
    "pNo": 0.4750208125,
    "status": "OPEN",
    "marketVersion": 1
  },
  "portfolio": {
    "collateral": 994.875052049,
    "yesShares": 10,
    "noShares": 0,
    "payoutIfYes": 10,
    "payoutIfNo": 0
  }
}
```

### 6.4 Trade invariants

For an unchanged state:

```text
quote(request) == executedTrade.quote
```

Any failed trade must leave both market and portfolio state unchanged.

---

## 7. Stale quote handling

The quote response contains the current `marketVersion`.

The trade request must include that version.

If the current version differs:

- return HTTP `409 Conflict`;
- return error code `QUOTE_STALE`;
- do not mutate state.

Error example:

```json
{
  "code": "QUOTE_STALE",
  "message": "Market price changed. Review the updated quote and confirm again."
}
```

Frontend behavior:

1. close the confirmation dialog;
2. refresh market data;
3. refresh the quote;
4. show a toast;
5. require a new user confirmation.

The frontend must never auto-execute a refreshed quote.

---

## 8. Frontend behavior

### 8.1 Page composition

The frontend is a single page without React Router.

It contains:

- market panel;
- current probability visualization;
- trade panel;
- portfolio panel.

### 8.2 Market panel

Display:

- market question;
- market status;
- YES probability;
- NO probability.

### 8.3 Probability visualization

Display a simple horizontal YES/NO probability bar.

Requirements:

- no chart library;
- values come from backend market response;
- update after market refetch;
- no historical series;
- no tooltip required.

### 8.4 Trade panel

The user can:

- select YES or NO;
- enter shares;
- receive a live quote after 300 ms debounce;
- review quote details;
- open a confirmation dialog;
- confirm trade execution.

Quote panel displays:

- total cost;
- average price;
- price impact;
- resulting YES probability.

### 8.5 Quote state behavior

When input is invalid or empty:

- no quote request is sent;
- quote output is hidden or replaced with a neutral placeholder;
- confirm action is disabled.

When outcome or shares change:

- previous quote is removed immediately;
- a new debounced request starts;
- stale quote data is not shown as current.

When quote loading:

- show a compact loading state or skeleton;
- keep confirm disabled.

When quote fails:

- show an inline error;
- keep confirm disabled.

When quoted cost exceeds collateral:

- show the quote;
- show insufficient collateral state;
- keep confirm disabled.

### 8.6 Confirmation dialog

The confirmation dialog opens only when a valid quote exists.

It displays:

- outcome;
- shares;
- total cost;
- average price;
- price impact;
- current YES probability;
- resulting YES probability;
- remaining collateral after trade.

Remaining collateral may be calculated in the frontend from authoritative backend values:

```text
portfolio.collateral - quote.cost
```

During execution:

- confirm button is disabled;
- button text indicates execution;
- duplicate submissions are prevented.

### 8.7 Success behavior

After successful trade:

1. close confirmation dialog;
2. show success toast;
3. clear share input;
4. invalidate market query;
5. invalidate portfolio query;
6. invalidate quote state.

Suggested toast:

```text
Bought 10 YES shares for 5.12 USDC
```

### 8.8 Theme

Use a dark visual theme without a theme switch.

The UI only needs to be desktop-friendly and clearly readable.

---

## 9. Error behavior

### 9.1 Validation errors

Display input validation errors inline.

### 9.2 Quote errors

Display quote errors inline in the trade panel.

### 9.3 Trade errors

Display trade errors as toasts.

### 9.4 Required error codes

```text
VALIDATION_ERROR
MARKET_CLOSED
INSUFFICIENT_COLLATERAL
INVALID_OUTCOME
INVALID_SHARES
QUOTE_STALE
INTERNAL_ERROR
```

### 9.5 User-facing messages

```text
QUOTE_STALE:
Market price changed. Review the updated quote and confirm again.

INSUFFICIENT_COLLATERAL:
You do not have enough USDC for this trade.

INTERNAL_ERROR:
Something went wrong. Please try again.
```

Unexpected backend errors must not expose stack traces.

---

## 10. Loading behavior

Initial market and portfolio loading uses skeleton cards.

If either required initial query fails:

- show an error state;
- provide a retry action.

The trade confirmation button is disabled while a trade is executing.

---

## 11. Persistence behavior

Frontend reload:

- market state remains available while backend is running;
- frontend refetches market and portfolio.

Backend restart:

- market resets to initial state;
- portfolio resets to initial state;
- this is expected behavior.

---

## 12. Acceptance scenarios

### 12.1 Initial state

Given the backend has just started, when the page loads, then:

```text
pYes = 0.5
pNo = 0.5
collateral = 1000
yesShares = 0
noShares = 0
```

### 12.2 Buy YES

Given the initial state, when the user quotes and buys `10 YES`, then:

- quote does not mutate state;
- executed cost matches the quote;
- `qYes` becomes `10`;
- `qNo` remains `0`;
- `pYes` increases above `0.5`;
- collateral decreases by the executed cost;
- YES holdings become `10`;
- market version increments.

### 12.3 Buy NO

Given an open market, when the user buys NO shares, then:

- `qNo` increases;
- `pNo` increases;
- `pYes` decreases;
- NO holdings increase;
- collateral decreases by LMSR cost.

### 12.4 Invalid shares

Requests with any of the following are rejected:

```text
shares = 0
shares < 0
shares > 1000
decimal shares
NaN
Infinity
non-numeric value
```

No state changes occur.

### 12.5 Insufficient collateral

Given a valid quote whose cost exceeds collateral, when trade execution is requested, then:

- return `INSUFFICIENT_COLLATERAL`;
- market state remains unchanged;
- portfolio state remains unchanged.

### 12.6 Stale quote

Given a quote with market version `N`, when another trade changes the market to version `N + 1`, then executing the old quote:

- returns HTTP `409`;
- returns `QUOTE_STALE`;
- does not mutate state;
- requires the frontend user to review a refreshed quote.

### 12.7 Restart behavior

When the backend process restarts, then market and portfolio return to their initial state.

---

## 13. Out of scope

The following are not functional requirements:

- authentication;
- multiple users;
- market selection;
- multiple markets;
- sell flow;
- resolution;
- redemption;
- trade history;
- position lots;
- historical cost basis;
- profit analytics;
- blockchain;
- wallets;
- database;
- WebSockets;
- historical charts;
- admin features.
