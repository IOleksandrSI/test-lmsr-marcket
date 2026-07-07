# Non-Functional Requirements — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `02-non-functional-requirements.md`
- **Source of truth:** Original technical task, approved `00-project-brief.md`, and approved `01-functional-requirements.md`

---

## 2. Purpose

This document defines the non-functional requirements for the LMSR Market technical task.

The objective is to ensure that the implementation is:

- correct;
- deterministic;
- testable;
- locally responsive;
- safe against invalid input;
- consistent under concurrent trade execution;
- easy to run and review;
- small enough to remain appropriate for the technical task.

No enterprise-grade operational requirements are introduced unless they directly support correctness or reviewability.

---

## 3. Performance

### 3.1 General expectation

The application is a local demo system and has no formal production SLA.

The backend must still respond quickly enough to support a responsive live-quote experience.

### 3.2 Quote responsiveness

`POST /api/quote` should complete fast enough that a 300 ms frontend debounce feels immediate in normal local development conditions.

The implementation must avoid:

- blocking I/O;
- unnecessary serialization;
- repeated expensive calculations;
- artificial delays;
- redundant backend calls for the same form state.

### 3.3 Trade responsiveness

`POST /api/trade` must execute synchronously within the backend process and return the updated state in a single response.

No background processing is required.

### 3.4 Capacity assumptions

The system is designed for:

- one market;
- one demo user;
- one Node.js process;
- local or reviewer-driven usage;
- low request volume.

Horizontal scaling is out of scope.

---

## 4. Concurrency and consistency

### 4.1 Execution model

The backend runs as a single NestJS application in one Node.js process.

### 4.2 Trade protection

Trade execution must use an in-process mutex or equivalent serialized critical section.

The protected section must cover:

```text
read market and portfolio state
validate market version
calculate quote
validate collateral
update market
update portfolio
increment market version
commit changes
```

### 4.3 Atomicity

A trade must either:

- update both market and portfolio successfully; or
- update neither.

Partial updates are not allowed.

### 4.4 Quote consistency

For the same unchanged state and request:

```text
quote result == executed trade quote
```

### 4.5 Stale quote protection

The system uses optimistic concurrency through `marketVersion`.

A mismatched version must:

- return HTTP `409 Conflict`;
- return `QUOTE_STALE`;
- leave state unchanged.

### 4.6 Out of scope

The system does not provide:

- distributed locking;
- multi-process consistency;
- cross-instance synchronization;
- database transactions;
- cluster-safe state;
- high-availability guarantees.

---

## 5. Reliability

### 5.1 Deterministic domain behavior

The LMSR pricing module must be pure and deterministic.

The same valid inputs must always produce the same outputs within floating-point tolerance.

### 5.2 State integrity

Any rejected request must leave application state unchanged.

This includes:

- validation failures;
- stale quote failures;
- insufficient collateral;
- unexpected trade execution errors.

### 5.3 Restart behavior

State is intentionally in memory.

After backend restart:

```text
market state resets
portfolio resets
marketVersion resets
```

This behavior must be documented and must not be treated as an error.

---

## 6. Numerical robustness

### 6.1 Stable calculations

The LMSR implementation must use numerically stable techniques, including:

- log-sum-exp for the cost function;
- stable logistic calculation for probabilities;
- finite input checks;
- tolerance-based assertions.

### 6.2 Floating-point policy

JavaScript `number` is approved for this technical task.

Rules:

- no internal rounding during pricing;
- no repeated round-and-recalculate cycles;
- UI formatting only at display boundaries;
- all tests use tolerance-based comparisons;
- collateral comparisons may use a documented epsilon.

### 6.3 Invalid numeric inputs

The backend must reject:

- `NaN`;
- `Infinity`;
- `-Infinity`;
- non-numeric values;
- decimal shares;
- values outside the approved range.

---

## 7. Security

### 7.1 Authentication

Authentication and authorization are out of scope.

The application uses one demo user only.

### 7.2 Input validation

All API inputs must be validated on the backend.

Frontend validation improves UX but must not be treated as a security boundary.

### 7.3 CORS

CORS must allow only the configured frontend origin.

Default local origin:

```text
http://localhost:4200
```

### 7.4 Secrets

The project must not require secrets.

Environment configuration may include:

```text
BACKEND_PORT
FRONTEND_ORIGIN
API_BASE_URL
```

No credentials, API keys, or private tokens should exist in the repository.

### 7.5 Error exposure

Unexpected errors must not expose:

- stack traces;
- internal file paths;
- implementation details;
- framework internals.

### 7.6 Dependency discipline

Only dependencies required by the approved architecture should be added.

Avoid introducing packages for functionality that can be implemented clearly with the existing stack.

---

## 8. Observability

### 8.1 Logging scope

The backend must provide minimal structured logs for:

- application startup;
- unexpected errors;
- failed trade execution;
- stale quote rejection;
- insufficient collateral rejection.

### 8.2 Logging constraints

Logs must not include:

- secrets;
- stack traces in normal client responses;
- unnecessary full request payloads;
- excessive debug noise.

### 8.3 Out of scope

The project does not require:

- Prometheus;
- OpenTelemetry;
- distributed tracing;
- dashboards;
- alerting;
- external log aggregation;
- metrics collection.

---

## 9. Maintainability

### 9.1 Code organization

The codebase must preserve clear separation between:

- domain logic;
- application use cases;
- repository abstractions;
- in-memory infrastructure;
- HTTP transport;
- generated API client;
- UI components.

### 9.2 Complexity limits

The implementation must avoid:

- speculative abstractions;
- generic repository frameworks;
- event buses;
- command buses;
- unnecessary base classes;
- duplicated pricing formulas;
- hidden side effects.

### 9.3 Type safety

TypeScript strict mode is required.

The implementation must avoid `any` unless technically unavoidable and explicitly justified.

### 9.4 Generated code

Generated Orval code must:

- be committed;
- not be edited manually;
- be reproducible from the OpenAPI document.

---

## 10. Testability

### 10.1 Required test layers

The following test layers are required:

1. LMSR pricing unit tests.
2. Minimal application-level tests for quote/trade consistency.
3. Minimal frontend behavior tests.

### 10.2 Coverage expectation

A formal repository-wide coverage threshold is not required.

The LMSR module must still have strong practical coverage of:

- initial prices;
- probability invariant;
- YES and NO symmetry;
- positive trade cost;
- price movement;
- average price behavior;
- invalid inputs;
- large valid quantities;
- immutability;
- golden vector.

### 10.3 Test determinism

Tests must not depend on:

- wall-clock time;
- random input without fixed seed;
- external services;
- network access;
- execution order.

---

## 11. Developer experience

### 11.1 Required commands

The repository must provide:

```bash
pnpm dev
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm generate:openapi
pnpm generate:api
```

### 11.2 Local startup

A reviewer should be able to:

1. install dependencies;
2. generate OpenAPI;
3. generate API client;
4. start backend and frontend;
5. use the application locally.

### 11.3 Environment setup

An `.env.example` must document all configurable values.

No hidden setup steps are allowed.

---

## 12. Quality gates

The following must pass before the project is considered complete:

```text
lint
test
typecheck
build
generate:openapi
generate:api
```

Additionally:

- generated API files must be current;
- Swagger documentation must match implemented endpoints;
- frontend must use generated API integrations;
- README instructions must be verified;
- no required behavior may exist only in undocumented code.

No formal coverage percentage is required.

---

## 13. Compatibility

### 13.1 Runtime

The project must use a current Node.js LTS-compatible setup.

### 13.2 Browser support

The frontend only needs to support current evergreen desktop browsers.

Legacy browser support is not required.

### 13.3 Platform assumptions

The project should run on macOS, Linux, and Windows through standard Node.js and pnpm tooling.

---

## 14. Accessibility and usability

The UI must provide:

- readable contrast in dark mode;
- visible labels;
- keyboard-accessible form controls;
- disabled states;
- clear loading states;
- clear error feedback;
- legible price-impact information.

Full WCAG certification is not required.

---

## 15. Documentation quality

Documentation must be:

- accurate;
- consistent with implementation;
- concise;
- explicit about assumptions;
- explicit about limitations;
- free of claims about unimplemented features.

The README must explain the LMSR formulas and the selected numerical strategy clearly enough for a live technical walkthrough.

---

## 16. Definition of non-functional completion

The non-functional requirements are satisfied when:

- local quote UX is responsive;
- concurrent trades cannot corrupt state within one process;
- failed trades are atomic;
- LMSR calculations remain finite for valid inputs;
- backend validation is authoritative;
- CORS is restricted;
- logs cover expected failure points;
- strict typing passes;
- quality-gate commands pass;
- setup is reproducible from repository documentation;
- no out-of-scope operational infrastructure is introduced.
