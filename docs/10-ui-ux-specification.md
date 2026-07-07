# UI/UX Specification — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `10-ui-ux-specification.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. UX objective

The interface must make the LMSR trading flow easy to understand:

1. inspect the current market probability;
2. choose YES or NO;
3. enter a number of shares;
4. review a live quote;
5. understand price impact;
6. confirm the trade;
7. see updated market and portfolio state.

The UI must remain simple, clear, and desktop-oriented.

The task is not evaluated on visual polish, but price impact and resulting probability must be legible.

---

## 3. Page structure

The frontend is a single page without React Router.

Recommended structure:

```text
Header
Market Overview
Main Content
  Trade Panel
  Portfolio Panel
```

Desktop layout:

```text
┌──────────────────────────────────────────────┐
│ Header                                       │
├──────────────────────────────────────────────┤
│ Market Overview                              │
│ Question, Status, YES %, NO %, Probability   │
├───────────────────────────┬──────────────────┤
│ Trade Panel               │ Portfolio Panel  │
└───────────────────────────┴──────────────────┘
```

At narrower widths, the trade and portfolio panels may stack vertically.

---

## 4. Visual style

Use a dark prediction-market dashboard style.

Characteristics:

- dark page background;
- elevated cards;
- clear typography;
- strong contrast;
- YES and NO visually distinguishable;
- restrained use of accent colors;
- no decorative animation requirement;
- no theme toggle.

Use shadcn/ui defaults where practical.

---

## 5. Header

The header displays:

```text
LMSR Market
Mini Prediction Market
```

Optional secondary text:

```text
Powered by a Logarithmic Market Scoring Rule
```

No navigation is required.

---

## 6. Market overview

The market overview card displays:

- market question;
- `OPEN` status badge;
- current YES probability;
- current NO probability;
- horizontal probability bar.

Question:

```text
Will BTC close above $100,000 on 31 Dec 2026?
```

### 6.1 Probability values

Display:

```text
YES 50.00%
NO 50.00%
```

Values are backend-provided and formatted to two decimal places.

### 6.2 Probability bar

Use a single horizontal bar divided into YES and NO segments.

Requirements:

- YES segment width equals `pYes × 100`;
- NO segment width equals `pNo × 100`;
- labels remain visible outside or inside the bar;
- no chart library;
- no historical data;
- no tooltip required.

The bar must not independently calculate market probabilities.

---

## 7. Trade panel

The trade panel contains:

1. outcome selection;
2. shares input;
3. validation message;
4. live quote section;
5. confirm trade action.

---

## 8. Outcome selection

Use shadcn/ui `Tabs`.

Options:

```text
YES
NO
```

Default:

```text
YES
```

Changing the outcome must:

- clear the currently displayed quote;
- start a new debounced quote request if shares remain valid;
- update button labels;
- preserve the entered number of shares.

---

## 9. Shares input

Label:

```text
Shares
```

Placeholder:

```text
Enter number of shares
```

Input rules:

```text
integer only
minimum 1
maximum 1000
```

Optional supporting text:

```text
Enter a whole number between 1 and 1000.
```

Invalid input displays an inline message.

Examples:

```text
Shares are required.
Shares must be a whole number.
Minimum purchase is 1 share.
Maximum purchase is 1000 shares.
```

---

## 10. Live quote behavior

A quote request is triggered after:

```text
300 ms debounce
```

Conditions:

- outcome valid;
- shares valid;
- input non-empty.

While waiting:

- old quote is hidden;
- compact skeleton or loading indicator is shown;
- confirmation is disabled.

When successful, display the quote summary.

When failed, display an inline error.

---

## 11. Quote summary

Display these fields:

```text
Total cost
Average price
Price impact
Resulting YES probability
```

Recommended card layout:

```text
Total cost                5.12 USDC
Average price             0.5125 USDC
Price impact              2.50%
Resulting YES probability 52.50%
```

### 11.1 Formatting

```text
cost → 2 decimals
average price → 4 decimals
price impact → 2 decimals
probability → 2 decimals
```

### 11.2 Price-impact emphasis

Price impact must be visually prominent enough to be noticed before confirmation.

Recommended treatment:

- dedicated row;
- supporting description;
- warning styling only when materially high.

Suggested helper text:

```text
Average execution price compared with the current outcome price.
```

No fixed warning threshold is required.

---

## 12. Insufficient collateral state

If:

```text
quote.cost > portfolio.collateral
```

the UI must:

- keep the quote visible;
- show a warning;
- disable the confirm button.

Message:

```text
You do not have enough USDC for this trade.
```

---

## 13. Primary trade action

Button label should be dynamic.

Examples:

```text
Review YES trade
Review NO trade
```

The button is disabled when:

- shares invalid;
- quote missing;
- quote loading;
- quote failed;
- collateral insufficient;
- trade mutation active.

The button opens the confirmation dialog.

---

## 14. Confirmation dialog

Use shadcn/ui `Dialog`.

Title:

```text
Confirm trade
```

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

Example:

```text
Outcome                    YES
Shares                     10
Total cost                 5.12 USDC
Average price              0.5125 USDC
Price impact               2.50%
Current YES probability    50.00%
Resulting YES probability  52.50%
Remaining collateral       994.88 USDC
```

Actions:

```text
Cancel
Confirm trade
```

During execution:

- confirm button disabled;
- label changes to `Executing...`;
- duplicate submissions prevented.

The dialog may remain dismissible through Cancel before execution starts.

---

## 15. Trade success

After success:

- close dialog;
- clear shares input;
- show success toast;
- refresh market;
- refresh portfolio;
- clear quote state.

Toast example:

```text
Bought 10 YES shares for 5.12 USDC
```

---

## 16. Stale quote UX

If backend returns:

```text
409 QUOTE_STALE
```

the UI must:

1. close the dialog;
2. refresh market state;
3. refresh the quote;
4. show a toast;
5. require explicit confirmation again.

Message:

```text
Market price changed. Review the updated quote and confirm again.
```

The refreshed trade must never execute automatically.

---

## 17. Portfolio panel

Display:

```text
Collateral
YES shares
NO shares
Payout if YES
Payout if NO
```

Example:

```text
Collateral       994.88 USDC
YES shares       10
NO shares        0
Payout if YES    10.00 USDC
Payout if NO     0.00 USDC
```

The UI must use backend-provided payout fields.

The panel must not calculate:

- profit;
- loss;
- cost basis;
- historical average price;
- account equity.

---

## 18. Initial loading state

On initial load, show skeleton cards for:

- market overview;
- trade panel dependencies;
- portfolio panel.

Avoid a full-page spinner if the card layout can remain visible.

---

## 19. Initial error state

If market or portfolio cannot load:

- show an error card;
- show a retry button;
- disable trade actions until required data is available.

Message:

```text
Unable to load market data.
```

or:

```text
Unable to load portfolio data.
```

---

## 20. Quote error state

Quote failures are displayed inline in the trade panel.

Generic message:

```text
Unable to load quote. Please try again.
```

The confirm action remains disabled.

---

## 21. Trade error state

Trade errors are displayed as toasts.

Known messages:

```text
Market price changed. Review the updated quote and confirm again.

You do not have enough USDC for this trade.

Something went wrong. Please try again.
```

Raw Axios or backend stack information must not be shown.

---

## 22. Component inventory

Use shadcn/ui components where appropriate:

```text
Card
CardHeader
CardTitle
CardContent
Tabs
TabsList
TabsTrigger
Input
Label
Button
Badge
Dialog
DialogHeader
DialogContent
DialogFooter
Skeleton
Alert
Separator
Sonner
```

Do not add components solely for visual novelty.

---

## 23. Accessibility

Required:

- semantic heading hierarchy;
- visible form labels;
- keyboard-accessible tabs;
- keyboard-accessible dialog;
- focus management in dialog;
- visible focus state;
- disabled state communicated visually;
- errors connected to inputs;
- sufficient contrast;
- no color-only communication for errors.

---

## 24. Responsive behavior

Primary target:

```text
desktop
```

Minimum responsive expectation:

- no horizontal overflow;
- cards stack at narrower widths;
- controls remain usable;
- dialog remains within viewport.

Dedicated mobile optimization is out of scope.

---

## 25. Copy guidelines

Use concise, direct language.

Preferred terminology:

```text
Shares
Total cost
Average price
Price impact
Resulting probability
Collateral
Potential payout
```

Avoid unsupported terminology such as:

```text
Guaranteed return
Profit
Investment value
Odds boost
```

---

## 26. Formatting rules

Recommended display helpers:

```text
formatUsdc(5.1249) → "5.12 USDC"
formatPrice(0.512494) → "0.5125"
formatProbability(0.524979) → "52.50%"
formatPriceImpact(2.498959) → "2.50%"
```

Formatted values must never be reused for business calculations.

---

## 27. Visual acceptance criteria

The UI is acceptable when:

- the question is immediately visible;
- YES and NO probabilities are clear;
- outcome selection is obvious;
- live quote appears before confirmation;
- price impact is easy to find;
- confirmation displays the exact quoted terms;
- portfolio state is clear;
- loading and error states are understandable;
- stale quote requires reconfirmation;
- no LMSR math exists in frontend code.

---

## 28. Out of scope

Do not add:

- React Router;
- multiple pages;
- historical charts;
- trade history;
- wallet connection;
- authentication UI;
- sell interface;
- market resolution UI;
- animations requiring custom libraries;
- theme switch;
- mobile-specific redesign;
- profit or cost-basis widgets.
