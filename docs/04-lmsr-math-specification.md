# LMSR Mathematics Specification — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `04-lmsr-math-specification.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Purpose

This document defines the authoritative mathematical behavior of the LMSR pricing module.

The implementation must follow this document exactly.

The pricing module is the core of the technical task and must remain:

- pure;
- deterministic;
- numerically stable;
- independent of NestJS;
- independent of HTTP;
- independent of repositories;
- independently unit-tested.

---

## 3. Market parameters

The market is binary and has two outcomes:

```text
YES
NO
```

The fixed liquidity parameter is:

```text
b = 100
```

Initial outstanding quantities:

```text
qYes = 0
qNo = 0
```

The initial implied probabilities are:

```text
pYes = 0.5
pNo = 0.5
```

---

## 4. LMSR cost function

The LMSR cost function is:

```text
C(qYes, qNo)
  = b × ln(exp(qYes / b) + exp(qNo / b))
```

This function represents the cumulative cost of the current market state.

Trade pricing must use the change in this function.

The implementation must never treat:

```text
spotPrice × shares
```

as the authoritative trade cost.

---

## 5. Numerically stable cost calculation

A naive implementation may overflow for large quantities.

The production implementation must use log-sum-exp.

Define:

```text
x = qYes / b
y = qNo / b
m = max(x, y)
```

Then:

```text
logSumExp(x, y)
  = m + ln(exp(x - m) + exp(y - m))
```

The stable cost function is:

```text
C(qYes, qNo)
  = b × logSumExp(qYes / b, qNo / b)
```

Suggested implementation shape:

```ts
function logSumExp(a: number, b: number): number {
  const max = Math.max(a, b);

  return max + Math.log(
    Math.exp(a - max) + Math.exp(b - max),
  );
}

function calculateCost(state: LmsrState): number {
  return state.b * logSumExp(
    state.qYes / state.b,
    state.qNo / state.b,
  );
}
```

This is illustrative only; final naming follows the approved code structure.

---

## 6. Spot prices

Authoritative formulas:

```text
pYes =
  exp(qYes / b)
  /
  (exp(qYes / b) + exp(qNo / b))

pNo =
  exp(qNo / b)
  /
  (exp(qYes / b) + exp(qNo / b))
```

Required invariant:

```text
pYes + pNo ≈ 1
```

The implementation should use a stable logistic formulation.

Define:

```text
difference = (qYes - qNo) / b
```

Then:

```text
pYes = 1 / (1 + exp(-difference))
pNo = 1 - pYes
```

To avoid overflow for extreme differences, use a branch-stable logistic implementation:

```text
if difference >= 0:
  expNegative = exp(-difference)
  pYes = 1 / (1 + expNegative)

otherwise:
  expPositive = exp(difference)
  pYes = expPositive / (1 + expPositive)

pNo = 1 - pYes
```

This approach ensures that both probabilities remain finite for all approved valid market states.

---

## 7. Buy trade cost

Only buy trades are supported.

### 7.1 Buying YES

For a purchase of `shares` YES shares:

```text
before = C(qYes, qNo)
after  = C(qYes + shares, qNo)

cost = after - before
```

### 7.2 Buying NO

For a purchase of `shares` NO shares:

```text
before = C(qYes, qNo)
after  = C(qYes, qNo + shares)

cost = after - before
```

### 7.3 Required properties

For every valid buy trade:

```text
cost > 0
cost < shares
```

The second property follows from the binary payoff ceiling: each winning share resolves to `1.00 USDC`.

For the approved input range, all results must remain finite.

---

## 8. Average execution price

Average execution price is:

```text
avgPrice = cost / shares
```

For valid buy trades:

```text
0 < avgPrice < 1
```

Average execution price is the average price for the proposed trade only.

It is not:

- historical portfolio average;
- cost basis;
- mark price;
- current spot price.

---

## 9. Price impact

The approved price-impact definition is:

```text
priceImpact =
  ((avgPrice - currentOutcomePrice) / currentOutcomePrice) × 100
```

For a YES purchase:

```text
currentOutcomePrice = current pYes
```

For a NO purchase:

```text
currentOutcomePrice = current pNo
```

For a valid buy trade, price impact should be non-negative within floating-point tolerance.

The UI displays this as a percentage.

This definition must be documented in the final README because price impact may be defined differently by other systems.

---

## 10. Resulting probability

The quote response returns:

```text
newPriceYes
```

For a YES purchase:

```text
newPriceYes =
  priceYes(qYes + shares, qNo)
```

For a NO purchase:

```text
newPriceYes =
  priceYes(qYes, qNo + shares)
```

Expected directional behavior:

```text
buy YES → newPriceYes > current pYes
buy NO  → newPriceYes < current pYes
```

---

## 11. Input constraints

The pricing module must validate or defensively reject invalid domain inputs.

### 11.1 Liquidity parameter

```text
b must be finite
b > 0
```

### 11.2 Market quantities

```text
qYes must be finite
qNo must be finite
qYes >= 0
qNo >= 0
```

### 11.3 Shares

```text
shares must be finite
shares must be an integer
shares >= 1
shares <= 1000
```

### 11.4 Outcome

```text
outcome ∈ {YES, NO}
```

---

## 12. Precision and rounding

JavaScript `number` is used.

Rules:

- preserve full precision inside the pricing module;
- do not round cost before calculating average price;
- do not round probabilities before calculating price impact;
- do not round values before portfolio mutation;
- do not store formatted values;
- round only in the frontend for presentation.

Recommended UI formatting:

```text
collateral and cost: 2 decimal places
average price: 4 decimal places
probability: 2 percentage points
price impact: 2 percentage points
shares: integer
```

These display rules do not alter domain values.

---

## 13. Floating-point tolerances

Tests must use tolerance-based comparisons.

Approved default absolute tolerance:

```text
EPSILON = 1e-10
```

Examples:

```ts
expect(pYes + pNo).toBeCloseTo(1, 10);
expect(actualCost).toBeCloseTo(expectedCost, 10);
```

For state integrity and collateral checks, use a separately named business comparison epsilon:

```text
COLLATERAL_EPSILON = 1e-10
```

The implementation must not use JavaScript `Number.EPSILON` as a universal business tolerance because it is too small for accumulated floating-point calculations.

---

## 14. Golden vector

The required golden vector is derived independently from the LMSR equations.

Input:

```text
b = 100
qYes = 0
qNo = 0
outcome = YES
shares = 10
```

### 14.1 Initial cost

```text
C(0, 0)
  = 100 × ln(2)
  = 69.31471805599453
```

### 14.2 Resulting cost function value

```text
C(10, 0)
  = 100 × ln(exp(0.1) + 1)
  = 74.43966600735709
```

### 14.3 Trade cost

```text
cost
  = C(10, 0) - C(0, 0)
  = 5.124947951362557
```

### 14.4 Average price

```text
avgPrice
  = 5.124947951362557 / 10
  = 0.5124947951362557
```

### 14.5 Resulting YES probability

```text
newPriceYes
  = exp(0.1) / (exp(0.1) + 1)
  = 0.52497918747894
```

### 14.6 Price impact

Initial YES spot price:

```text
currentPriceYes = 0.5
```

Therefore:

```text
priceImpact
  = ((0.5124947951362557 - 0.5) / 0.5) × 100
  = 2.4989590272511464
```

### 14.7 Expected quote

```json
{
  "cost": 5.124947951362557,
  "avgPrice": 0.5124947951362557,
  "priceImpact": 2.4989590272511464,
  "newPriceYes": 0.52497918747894
}
```

The unit test must store these expected values explicitly.

It must not calculate expected values by invoking the same production implementation under test.

---

## 15. Symmetry vector

For the initial state, buying the same quantity of NO must be symmetric with buying YES.

Input:

```text
b = 100
qYes = 0
qNo = 0
outcome = NO
shares = 10
```

Expected:

```text
cost = 5.124947951362557
avgPrice = 0.5124947951362557
priceImpact = 2.4989590272511464
newPriceYes = 0.47502081252106
```

Symmetry assertions:

```text
YES buy cost = NO buy cost
YES buy avgPrice = NO buy avgPrice
YES resulting pYes = 1 - NO resulting pYes
```

---

## 16. Required mathematical tests

The pricing unit test suite must cover at least:

1. Initial prices are `0.5` and `0.5`.
2. `pYes + pNo ≈ 1`.
3. Golden vector for buying `10 YES`.
4. Symmetry vector for buying `10 NO`.
5. Buying YES increases `pYes`.
6. Buying NO decreases `pYes`.
7. Positive shares produce positive cost.
8. Average price is between `0` and `1`.
9. Larger same-direction trades have greater average execution price.
10. Quote does not mutate input state.
11. Invalid `b` is rejected.
12. Invalid market quantities are rejected.
13. Invalid shares are rejected.
14. Invalid outcome is rejected.
15. Large approved quantities remain finite.
16. Cost-function result remains finite.
17. Spot prices remain finite.
18. Repeated deterministic calls produce equivalent results.

---

## 17. Mathematical invariants

For every valid state:

```text
0 <= pYes <= 1
0 <= pNo <= 1
pYes + pNo ≈ 1
```

For every valid buy trade:

```text
cost > 0
0 < avgPrice < 1
priceImpact >= 0 within tolerance
```

For a YES purchase:

```text
newPriceYes > current pYes
```

For a NO purchase:

```text
newPriceYes < current pYes
```

---

## 18. Non-authoritative frontend behavior

The frontend may:

- format numeric values;
- calculate remaining collateral for display;
- convert probabilities to percentages.

The frontend must not independently calculate:

- LMSR cost;
- spot prices;
- average price;
- price impact;
- resulting probability.

The backend is the sole pricing authority.

---

## 19. Out of scope

The mathematics specification does not cover:

- selling;
- negative share deltas;
- fees;
- resolution;
- redemption;
- settlement;
- market-maker profit accounting;
- multiple outcomes beyond YES and NO;
- dynamic liquidity parameter;
- liquidity provisioning;
- decimal or fixed-point settlement arithmetic.
