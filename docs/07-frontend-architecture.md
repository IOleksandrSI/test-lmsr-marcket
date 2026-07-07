# Frontend Architecture — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `07-frontend-architecture.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Architectural objective

The frontend must provide a small, clear, and production-structured React application that:

- displays the current market state;
- displays the demo portfolio;
- requests live quotes from the backend;
- confirms and executes trades;
- handles stale quotes and validation errors;
- uses generated API contracts;
- avoids duplicating LMSR calculations;
- remains simple enough for a technical-task implementation.

The frontend is a single page without React Router.

---

## 3. Technology stack

The frontend uses:

- React;
- TypeScript strict mode;
- Nx React integration;
- Vite;
- shadcn/ui;
- TanStack Query;
- React Hook Form;
- Zod;
- Axios;
- Orval-generated API client and hooks;
- Vitest;
- React Testing Library.

No Redux, Zustand, MobX, React Router, WebSockets, or charting library is required.

---

## 4. Application structure

Suggested structure:

```text
apps/frontend/src/
  app/
    app.tsx
    providers.tsx
    query-client.ts
    styles.css

  features/
    market/
      components/
        market-panel.tsx
        probability-bar.tsx
      model/
        market-formatters.ts

    trade/
      components/
        trade-panel.tsx
        quote-summary.tsx
        trade-confirmation-dialog.tsx
      model/
        trade-form.schema.ts
        use-trade-form.ts
        trade-error-messages.ts

    portfolio/
      components/
        portfolio-panel.tsx

  shared/
    api/
      axios-instance.ts
      api-error.ts
    components/
      page-shell.tsx
      loading-card.tsx
      error-card.tsx
    lib/
      format-money.ts
      format-percentage.ts
      format-price.ts

  main.tsx
```

Generated API code lives outside the app:

```text
packages/api-client/src/generated
```

The exact number of files may be reduced, but the boundaries between market, trade, portfolio, shared API configuration, and generated client code must remain clear.

---

## 5. Page composition

The application renders one page containing:

```text
PageShell
  MarketPanel
    ProbabilityBar

  TradePanel
    OutcomeTabs
    SharesInput
    QuoteSummary
    ConfirmTradeButton
    TradeConfirmationDialog

  PortfolioPanel
```

Recommended desktop layout:

```text
top:
  market overview

main:
  left  → trade panel
  right → portfolio panel
```

The layout does not require dedicated mobile optimization, but it should degrade gracefully at narrower widths.

---

## 6. Provider setup

The root application must configure:

- TanStack Query provider;
- Sonner or approved toast provider;
- global dark-theme styles;
- shared Axios configuration.

No application-wide client-state provider is required.

---

## 7. Server-state architecture

TanStack Query is the sole manager of backend state.

Required server-state queries:

```text
market query
portfolio query
quote query
trade mutation
```

The frontend must not copy backend state into separate global state.

### 7.1 Market query

Uses generated endpoint:

```text
GET /api/market
```

Responsibilities:

- load market state;
- expose loading state;
- expose error state;
- refetch after successful trade;
- refetch after stale quote.

### 7.2 Portfolio query

Uses generated endpoint:

```text
GET /api/portfolio
```

Responsibilities:

- load portfolio;
- expose loading state;
- expose error state;
- refetch after successful trade.

### 7.3 Quote query

Uses generated endpoint:

```text
POST /api/quote
```

The quote query is enabled only when:

- outcome is valid;
- shares are valid;
- debounce has completed.

The query key must include:

```text
outcome
shares
```

The previous quote must not be displayed as current while a new quote is loading.

### 7.4 Trade mutation

Uses generated endpoint:

```text
POST /api/trade
```

On success:

1. close confirmation dialog;
2. show success toast;
3. clear shares input;
4. invalidate market query;
5. invalidate portfolio query;
6. clear quote state.

On stale quote:

1. close confirmation dialog;
2. invalidate market query;
3. invalidate quote query;
4. show stale quote toast;
5. require new confirmation.

---

## 8. Generated API client

The frontend must import API hooks and models from:

```text
packages/api-client/src/generated
```

Manual duplication of request or response interfaces is prohibited.

The only handwritten API infrastructure allowed is:

- configured Axios instance;
- base URL;
- common headers;
- error normalization;
- timeout policy;
- Orval mutator required by generation.

Generated files must not be edited manually.

---

## 9. Axios configuration

The shared Axios instance must define:

```text
baseURL = API_BASE_URL
Content-Type = application/json
```

Recommended development value:

```text
API_BASE_URL=http://localhost:3000
```

The client may normalize backend errors into an application-safe shape:

```ts
type ApiError = {
  code: string;
  message: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
};
```

No authentication interceptor is required.

---

## 10. Form architecture

The trade form uses:

- React Hook Form;
- Zod schema;
- generated Zod schema where practical;
- local UI validation matching backend rules.

Form values:

```ts
type TradeFormValues = {
  outcome: "YES" | "NO";
  shares: number | undefined;
};
```

Validation:

```text
outcome required
shares required
shares integer
shares >= 1
shares <= 1000
```

Frontend validation improves UX only.

The backend remains authoritative.

---

## 11. Debounced quote flow

The quote flow is:

```text
user changes outcome or shares
clear previous displayed quote
validate form
wait 300 ms
request quote
render loading state
render quote or error
```

The frontend must not send quote requests for:

- empty input;
- invalid input;
- decimal shares;
- shares below `1`;
- shares above `1000`.

A small reusable debounce hook is acceptable if it remains simple.

---

## 12. Market panel

The market panel displays:

- question;
- status badge;
- YES probability;
- NO probability;
- current probability bar.

Formatting:

```text
probabilities → percentage with 2 decimal places
status → OPEN
```

The market panel must not calculate market probabilities.

It uses backend values directly.

---

## 13. Probability bar

Use a simple CSS or shadcn-based horizontal bar.

Requirements:

- YES and NO segments;
- visible labels;
- percentage values;
- no external chart library;
- no historical data;
- no animation requirement;
- values update after market refetch.

The bar is informational only.

---

## 14. Trade panel

The trade panel contains:

- YES/NO tabs;
- integer shares input;
- validation messages;
- quote loading state;
- quote error state;
- quote summary;
- confirm button.

The confirm button is disabled when:

- form is invalid;
- quote is unavailable;
- quote is loading;
- quote failed;
- cost exceeds collateral;
- trade is executing.

---

## 15. Quote summary

Display:

```text
Total cost
Average price
Price impact
Resulting YES probability
```

Formatting:

```text
cost → 2 decimals + USDC
avgPrice → 4 decimals
priceImpact → 2 decimals + %
newPriceYes → 2 decimals + %
```

The quote summary must make price impact visually clear.

No additional portfolio analytics are required.

---

## 16. Confirmation dialog

The dialog opens only when:

- form is valid;
- quote exists;
- quote is current;
- collateral is sufficient.

Display:

```text
Outcome
Shares
Total cost
Average price
Price impact
Current YES probability
Resulting YES probability
Remaining collateral
```

Remaining collateral may be calculated as:

```text
portfolio.collateral - quote.cost
```

This is display-only arithmetic and does not duplicate pricing logic.

The trade request includes:

```text
outcome
shares
marketVersion
```

During submission:

- prevent duplicate requests;
- disable confirm action;
- show execution state.

---

## 17. Portfolio panel

Display backend-provided fields:

```text
collateral
yesShares
noShares
payoutIfYes
payoutIfNo
```

Formatting:

```text
collateral → 2 decimals + USDC
shares → integer
payout → 2 decimals + USDC
```

The frontend must not calculate payout values independently.

---

## 18. Loading and error states

### 18.1 Initial loading

Use skeleton cards for:

- market;
- portfolio;
- trade dependencies where necessary.

### 18.2 Initial query failure

Display an error card with retry action.

### 18.3 Quote failure

Display inline in the trade panel.

### 18.4 Trade failure

Display toast.

### 18.5 Stale quote

Display:

```text
Market price changed. Review the updated quote and confirm again.
```

The user must explicitly confirm the refreshed quote.

---

## 19. Toast behavior

Success example:

```text
Bought 10 YES shares for 5.12 USDC
```

Known error examples:

```text
You do not have enough USDC for this trade.

Market price changed. Review the updated quote and confirm again.

Something went wrong. Please try again.
```

Avoid exposing raw backend stack traces or Axios internals.

---

## 20. Styling

The application uses a dark theme without a theme toggle.

Use shadcn/ui primitives where appropriate:

```text
Card
Tabs
Input
Button
Badge
Dialog
Skeleton
Alert
Separator
Sonner
```

The implementation should resemble a clean prediction-market dashboard without spending time on custom visual effects.

---

## 21. Accessibility

Required:

- input labels;
- keyboard-accessible tabs;
- keyboard-accessible dialog;
- visible focus styles;
- disabled button states;
- clear inline validation;
- readable contrast;
- semantic headings.

Full accessibility certification is out of scope.

---

## 22. Formatting utilities

Formatting must be centralized in small pure helpers.

Suggested functions:

```ts
formatUsdc(value: number): string;
formatProbability(value: number): string;
formatPrice(value: number): string;
formatPriceImpact(value: number): string;
```

Formatting helpers must not feed formatted values back into calculations.

---

## 23. Frontend testing

Use Vitest and React Testing Library.

Minimum tests:

1. invalid shares disable quote/trade;
2. valid quote is displayed;
3. insufficient collateral disables confirm;
4. successful trade clears input and triggers refresh behavior;
5. stale quote displays error and requires reconfirmation.

Generated API code does not need direct unit tests.

Do not add Playwright.

---

## 24. Dependency rules

Allowed direction:

```text
app
  → features
  → shared
  → generated api client
```

Feature modules may use shared helpers.

Feature modules should not import implementation details from each other where simple composition in `app.tsx` is sufficient.

Avoid circular imports.

---

## 25. Explicitly prohibited frontend behavior

Do not implement:

- LMSR formulas;
- manual API response types;
- Redux or another global store;
- React Router;
- optimistic financial state updates;
- historical charting;
- multiple pages;
- authentication UI;
- wallet UI;
- sell flow;
- trade history;
- cost-basis analytics;
- theme switch;
- unnecessary animations.

---

## 26. Frontend definition of done

The frontend is complete when:

- one-page layout renders;
- market and portfolio load through generated hooks;
- quote uses backend-generated pricing;
- 300 ms debounce works;
- invalid input does not trigger quote;
- quote details are visible;
- confirmation dialog works;
- stale quote flow works;
- successful trade refreshes market and portfolio;
- errors and loading states are clear;
- dark theme is applied;
- frontend tests pass;
- lint, typecheck, and production build pass;
- no LMSR calculation exists in frontend code.
