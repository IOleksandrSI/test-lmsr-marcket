# Validation and Error Handling — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `08-validation-and-error-handling.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Purpose

This document defines the validation strategy and error-handling behavior for the LMSR Market application.

The implementation must ensure that:

- invalid requests are rejected consistently;
- domain invariants remain protected;
- failed trades never partially mutate state;
- frontend errors are understandable;
- framework-specific error shapes do not leak into the public API;
- unexpected errors do not expose internal implementation details.

---

## 3. Validation layers

Validation is applied at three levels.

### 3.1 Frontend validation

Purpose:

- prevent avoidable invalid requests;
- provide immediate user feedback;
- disable invalid actions.

Frontend validation is not authoritative.

### 3.2 Transport validation

NestJS DTO validation is authoritative for request shape and primitive constraints.

Purpose:

- reject malformed payloads;
- reject unsupported fields;
- normalize validation errors.

### 3.3 Domain validation

Domain validation protects business invariants even if application code bypasses the HTTP layer.

Purpose:

- reject invalid shares;
- reject invalid outcome;
- reject closed market;
- reject stale market version;
- reject insufficient collateral;
- reject invalid aggregate state.

---

## 4. Global NestJS validation

The backend must configure a global `ValidationPipe` with:

```text
whitelist = true
forbidNonWhitelisted = true
transform = true
```

This ensures:

- unknown properties are rejected;
- DTO transformation is enabled;
- only approved request fields are accepted.

A custom exception factory must convert NestJS validation failures to the approved API error format.

---

## 5. Request validation rules

## 5.1 Quote request

Approved shape:

```json
{
  "outcome": "YES",
  "shares": 10
}
```

Rules:

```text
outcome required
outcome must be YES or NO
shares required
shares must be numeric
shares must be finite
shares must be an integer
shares >= 1
shares <= 1000
no unknown fields
```

## 5.2 Trade request

Approved shape:

```json
{
  "outcome": "YES",
  "shares": 10,
  "marketVersion": 0
}
```

Rules:

```text
outcome required
outcome must be YES or NO
shares required
shares must be finite
shares must be an integer
shares >= 1
shares <= 1000
marketVersion required
marketVersion must be finite
marketVersion must be an integer
marketVersion >= 0
no unknown fields
```

---

## 6. Validation error response

HTTP status:

```text
400 Bad Request
```

Response shape:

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

Rules:

- `details` is optional for non-field errors;
- field paths use public DTO names;
- messages must be stable and human-readable;
- raw `class-validator` objects must not be returned.

---

## 7. Domain errors

The following domain/application errors are required.

### 7.1 InvalidSharesError

Raised when shares violate domain rules.

API mapping:

```text
HTTP 400
code = INVALID_SHARES
```

### 7.2 InvalidOutcomeError

Raised when outcome is unsupported.

API mapping:

```text
HTTP 400
code = INVALID_OUTCOME
```

### 7.3 MarketClosedError

Raised when attempting to quote or trade a non-open market.

API mapping:

```text
HTTP 409
code = MARKET_CLOSED
```

### 7.4 StaleQuoteError

Raised when submitted `marketVersion` differs from current version.

API mapping:

```text
HTTP 409
code = QUOTE_STALE
```

### 7.5 InsufficientCollateralError

Raised when the portfolio cannot afford the trade.

API mapping:

```text
HTTP 422
code = INSUFFICIENT_COLLATERAL
```

---

## 8. Error response contract

Base shape:

```ts
type ApiErrorResponse = {
  code: string;
  message: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
};
```

The API must not return:

- raw exception names;
- stack traces;
- file paths;
- SQL or infrastructure details;
- NestJS default validation payloads;
- Axios-specific information.

---

## 9. Error messages

Approved user-facing messages:

### Validation

```text
Request validation failed.
```

### Invalid shares

```text
Shares must be an integer between 1 and 1000.
```

### Invalid outcome

```text
Outcome must be YES or NO.
```

### Market closed

```text
This market is not open for trading.
```

### Stale quote

```text
Market price changed. Review the updated quote and confirm again.
```

### Insufficient collateral

```text
You do not have enough USDC for this trade.
```

### Internal error

```text
Something went wrong. Please try again.
```

---

## 10. Exception mapping

A global exception filter must map known exceptions explicitly.

Suggested mapping:

```ts
InvalidSharesError
  → 400 INVALID_SHARES

InvalidOutcomeError
  → 400 INVALID_OUTCOME

MarketClosedError
  → 409 MARKET_CLOSED

StaleQuoteError
  → 409 QUOTE_STALE

InsufficientCollateralError
  → 422 INSUFFICIENT_COLLATERAL
```

Unexpected exceptions:

```text
HTTP 500
code = INTERNAL_ERROR
```

---

## 11. Logging policy

### 11.1 Known errors

Known business errors should be logged minimally.

Recommended levels:

```text
QUOTE_STALE              → warn or debug
INSUFFICIENT_COLLATERAL  → warn or debug
VALIDATION_ERROR         → no error-level log required
```

### 11.2 Unexpected errors

Unexpected errors must be logged at error level with internal diagnostic context.

The client response must still remain safe and generic.

### 11.3 Sensitive data

No secrets exist in the current scope, but logs must still avoid dumping full request bodies by default.

---

## 12. Atomic failure behavior

Any error during trade execution must leave:

```text
market unchanged
portfolio unchanged
marketVersion unchanged
```

This applies to:

- stale quote;
- insufficient collateral;
- invalid request;
- domain validation failure;
- unexpected application error before commit.

The lock must always be released in a `finally`-equivalent path.

---

## 13. Quote-specific behavior

The quote endpoint:

- validates request shape;
- validates market state;
- calculates quote;
- does not check portfolio balance;
- does not mutate state.

A user may receive a valid quote whose cost exceeds available collateral.

The frontend must then disable execution and show the insufficient-balance state.

---

## 14. Trade-specific behavior

The trade endpoint:

1. validates request;
2. validates market status;
3. validates version;
4. calculates quote;
5. validates collateral;
6. applies changes atomically.

Validation order matters.

Recommended order:

```text
transport validation
market open validation
version validation
quote calculation
collateral validation
state mutation
```

This ensures stale requests fail before unnecessary mutation work.

---

## 15. Frontend validation

The trade form uses Zod with React Hook Form.

Rules must match backend constraints:

```text
outcome required
shares required
shares integer
shares >= 1
shares <= 1000
```

Frontend behavior:

- invalid input shows inline error;
- invalid input does not trigger quote request;
- invalid input disables confirmation;
- backend errors remain authoritative.

---

## 16. Frontend error presentation

### 16.1 Form validation errors

Display inline near the relevant field.

### 16.2 Quote errors

Display inline inside the trade panel.

### 16.3 Trade errors

Display as toast.

### 16.4 Initial market/portfolio errors

Display error card with retry action.

### 16.5 Stale quote

On `QUOTE_STALE`:

1. close dialog;
2. show toast;
3. refresh market;
4. refresh quote;
5. require new confirmation.

### 16.6 Insufficient collateral

If quote cost exceeds collateral:

- keep quote visible;
- show clear warning;
- disable confirm button.

If trade returns `INSUFFICIENT_COLLATERAL` due to a state change:

- show toast;
- refetch portfolio;
- require user action again.

---

## 17. Network errors

For network or unreachable-backend errors:

```text
quote request → inline message
trade request → toast
market/portfolio load → retry card
```

Approved generic network message:

```text
Unable to reach the server. Please try again.
```

Do not show raw Axios error text.

---

## 18. Retry behavior

Allowed retries:

- manual retry for initial market load;
- manual retry for initial portfolio load;
- user-triggered retry through form changes for quote;
- user-triggered trade retry after reviewing state.

Automatic retry policy should remain conservative.

Recommended TanStack Query defaults:

```text
GET queries: one retry
quote query: no automatic retry
trade mutation: no automatic retry
```

This avoids duplicate financial actions.

---

## 19. Error normalization in frontend

A shared helper may normalize Axios errors into:

```ts
type NormalizedApiError = {
  code: string;
  message: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
};
```

The helper must:

- recognize backend error responses;
- fall back to safe generic messages;
- avoid leaking transport details into components.

---

## 20. Unsupported fields

Requests with additional fields must be rejected.

Example:

```json
{
  "outcome": "YES",
  "shares": 10,
  "admin": true
}
```

Expected:

```text
400 VALIDATION_ERROR
```

This behavior is enforced through:

```text
whitelist = true
forbidNonWhitelisted = true
```

---

## 21. Numeric edge cases

The system must reject:

```text
NaN
Infinity
-Infinity
decimal shares
scientific notation that resolves outside range
negative zero if treated inconsistently
numeric strings when transformation is ambiguous
```

The DTO and domain layers must agree on accepted numeric input.

The preferred contract accepts JSON numbers only, not numeric strings.

---

## 22. Testing requirements

Required validation and error tests:

1. invalid outcome returns `400`;
2. zero shares returns `400`;
3. negative shares returns `400`;
4. decimal shares returns `400`;
5. shares above `1000` returns `400`;
6. unknown field returns `400`;
7. stale quote returns `409`;
8. insufficient collateral returns `422`;
9. unexpected error returns safe `500`;
10. failed trade does not mutate market;
11. failed trade does not mutate portfolio;
12. frontend renders inline validation;
13. frontend handles stale quote;
14. frontend disables trade when collateral is insufficient.

---

## 23. Out of scope

This document does not define:

- authentication errors;
- authorization errors;
- rate limits;
- database constraint errors;
- external provider failures;
- blockchain failures;
- idempotency conflicts;
- distributed transaction errors.

---

## 24. Definition of done

Validation and error handling are complete when:

- frontend and backend validation rules match;
- backend validation remains authoritative;
- error responses use one stable contract;
- known errors map to correct HTTP statuses;
- stale quote handling works;
- insufficient collateral handling works;
- unexpected errors are safe;
- failed trades are atomic;
- frontend presents errors in the approved location;
- tests cover required failure scenarios.
