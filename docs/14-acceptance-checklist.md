# Acceptance Checklist — LMSR Market

## 1. Document status

- **Status:** Draft for approval
- **Project:** `lmsr-market`
- **Document:** `14-acceptance-checklist.md`
- **Source of truth:** Original technical task and approved project documentation

---

## 2. Purpose

This checklist is the final verification source for the LMSR Market project.

The implementation is accepted only when every required item is satisfied.

Optional or future improvements must not be treated as required completion criteria.

---

## 3. Repository and tooling

- [ ] Nx integrated monorepo exists.
- [ ] `pnpm` is the package manager.
- [ ] `apps/backend` exists.
- [ ] `apps/frontend` exists.
- [ ] `packages/api-client` exists.
- [ ] `docs/` contains all approved numbered documents.
- [ ] Root `AGENTS.md` exists.
- [ ] `apps/backend/AGENTS.md` exists.
- [ ] `apps/frontend/AGENTS.md` exists.
- [ ] `.env.example` exists.
- [ ] Root scripts exist for:
  - [ ] `pnpm dev`
  - [ ] `pnpm lint`
  - [ ] `pnpm test`
  - [ ] `pnpm typecheck`
  - [ ] `pnpm build`
  - [ ] `pnpm generate:openapi`
  - [ ] `pnpm generate:api`

---

## 4. Backend architecture

- [ ] Backend uses NestJS.
- [ ] Backend uses Express adapter.
- [ ] One cohesive `MarketModule` exists.
- [ ] Domain, application, infrastructure, and presentation boundaries are clear.
- [ ] LMSR pricing has no NestJS dependency.
- [ ] Controllers are thin.
- [ ] Repositories are abstracted.
- [ ] In-memory repository implementations exist.
- [ ] No database or ORM is present.
- [ ] No CQRS package is present.
- [ ] No event bus or domain event infrastructure is present.
- [ ] No generic repository abstraction is present.

---

## 5. Domain model

- [ ] `Market` aggregate exists.
- [ ] `Portfolio` aggregate exists.
- [ ] `Outcome` exists.
- [ ] `Shares` exists.
- [ ] `Collateral` exists.
- [ ] `MarketVersion` exists.
- [ ] Domain errors exist:
  - [ ] `InvalidSharesError`
  - [ ] `InvalidOutcomeError`
  - [ ] `MarketClosedError`
  - [ ] `InsufficientCollateralError`
  - [ ] `StaleQuoteError`
- [ ] `Trade` is not persisted as an entity.
- [ ] No historical cost basis is implemented.
- [ ] No trade history is implemented.

---

## 6. LMSR mathematics

- [ ] `b = 100`.
- [ ] Initial `qYes = 0`.
- [ ] Initial `qNo = 0`.
- [ ] Initial `pYes = 0.5`.
- [ ] Initial `pNo = 0.5`.
- [ ] Cost function follows LMSR.
- [ ] Trade cost uses cost-function difference.
- [ ] Trade cost is not calculated as `spotPrice × shares`.
- [ ] Stable log-sum-exp is used.
- [ ] Stable probability calculation is used.
- [ ] `pYes + pNo ≈ 1`.
- [ ] Internal calculations are not rounded.
- [ ] JavaScript `number` is used.
- [ ] Floating-point tolerance is explicit.
- [ ] Golden vector for `10 YES` matches approved values.
- [ ] Symmetry vector for `10 NO` matches approved values.
- [ ] Frontend contains no LMSR formulas.

---

## 7. Market behavior

- [ ] Exactly one hardcoded market exists.
- [ ] Question matches the approved text.
- [ ] Market status is `OPEN`.
- [ ] Market version starts at `0`.
- [ ] Market version increments only after successful trade.
- [ ] Buying YES increases `qYes`.
- [ ] Buying YES increases `pYes`.
- [ ] Buying NO increases `qNo`.
- [ ] Buying NO decreases `pYes`.
- [ ] Buy-only flow is implemented.
- [ ] Sell flow is not implemented.
- [ ] Resolution is not implemented.
- [ ] Redemption is not implemented.

---

## 8. Portfolio behavior

- [ ] Initial collateral is `1000.00 USDC`.
- [ ] Initial YES holdings are `0`.
- [ ] Initial NO holdings are `0`.
- [ ] Successful trade subtracts exact LMSR cost.
- [ ] Successful trade increments selected holdings.
- [ ] Portfolio never becomes negative beyond approved epsilon.
- [ ] `payoutIfYes = yesShares`.
- [ ] `payoutIfNo = noShares`.
- [ ] Payout values are returned by backend.
- [ ] Profit analytics are not implemented.
- [ ] Lot accounting is not implemented.

---

## 9. API endpoints

- [ ] `GET /api/market` exists.
- [ ] `GET /api/portfolio` exists.
- [ ] `POST /api/quote` exists.
- [ ] `POST /api/trade` exists.
- [ ] Global prefix is `/api`.
- [ ] No API version prefix exists.
- [ ] JSON fields use `camelCase`.
- [ ] API returns full-precision numbers.
- [ ] Backend remains pricing source of truth.

---

## 10. Market API contract

- [ ] Response includes `question`.
- [ ] Response includes `b`.
- [ ] Response includes `qYes`.
- [ ] Response includes `qNo`.
- [ ] Response includes `pYes`.
- [ ] Response includes `pNo`.
- [ ] Response includes `status`.
- [ ] Response includes `marketVersion`.

---

## 11. Portfolio API contract

- [ ] Response includes `collateral`.
- [ ] Response includes `yesShares`.
- [ ] Response includes `noShares`.
- [ ] Response includes `payoutIfYes`.
- [ ] Response includes `payoutIfNo`.

---

## 12. Quote API contract

- [ ] Request accepts `outcome`.
- [ ] Request accepts `shares`.
- [ ] Quote response includes `cost`.
- [ ] Quote response includes `avgPrice`.
- [ ] Quote response includes `priceImpact`.
- [ ] Quote response includes `newPriceYes`.
- [ ] Quote response includes `marketVersion`.
- [ ] Quote does not mutate market.
- [ ] Quote does not mutate portfolio.
- [ ] Quote may be returned even when balance is insufficient.
- [ ] Quote uses current market state.
- [ ] Quote uses the same pricing path as trade.

---

## 13. Trade API contract

- [ ] Request accepts `outcome`.
- [ ] Request accepts `shares`.
- [ ] Request accepts `marketVersion`.
- [ ] Trade validates market status.
- [ ] Trade validates market version.
- [ ] Trade validates collateral.
- [ ] Trade returns executed quote.
- [ ] Trade returns updated market.
- [ ] Trade returns updated portfolio.
- [ ] Quote and immediate trade agree for unchanged state.

---

## 14. Validation

- [ ] `outcome` accepts only `YES` or `NO`.
- [ ] `shares` is required.
- [ ] `shares` must be a number.
- [ ] `shares` must be finite.
- [ ] `shares` must be an integer.
- [ ] `shares >= 1`.
- [ ] `shares <= 1000`.
- [ ] `marketVersion` is required for trade.
- [ ] `marketVersion` is a non-negative integer.
- [ ] Unknown request fields are rejected.
- [ ] Backend validation is authoritative.
- [ ] Domain validation remains defensive.
- [ ] Numeric strings are not accepted as valid shares unless explicitly transformed by approved DTO behavior.

---

## 15. Error handling

- [ ] Error responses use the approved shape.
- [ ] `VALIDATION_ERROR` maps to `400`.
- [ ] `INVALID_OUTCOME` maps to `400`.
- [ ] `INVALID_SHARES` maps to `400`.
- [ ] `MARKET_CLOSED` maps to `409`.
- [ ] `QUOTE_STALE` maps to `409`.
- [ ] `INSUFFICIENT_COLLATERAL` maps to `422`.
- [ ] `INTERNAL_ERROR` maps to `500`.
- [ ] Stack traces are not returned.
- [ ] Raw NestJS validation payloads are not returned.
- [ ] Raw Axios error details are not shown in UI.

---

## 16. Atomicity and concurrency

- [ ] Trade execution uses an in-process lock.
- [ ] Entire trade flow is protected by the critical section.
- [ ] State is copied or isolated before mutation.
- [ ] Market is not partially committed.
- [ ] Portfolio is not partially committed.
- [ ] Failed trade leaves market unchanged.
- [ ] Failed trade leaves portfolio unchanged.
- [ ] Failed trade leaves market version unchanged.
- [ ] Lock is released after success.
- [ ] Lock is released after failure.
- [ ] Same-version concurrent trades cannot both commit.
- [ ] Distributed locking is not implemented.

---

## 17. Swagger and OpenAPI

- [ ] Swagger UI is available at `/api/docs`.
- [ ] All four endpoints are documented.
- [ ] Swagger tags are present.
- [ ] Operation summaries are present.
- [ ] Request DTO schemas are present.
- [ ] Response DTO schemas are present.
- [ ] Error response schemas are present.
- [ ] Request/response examples are present.
- [ ] `pnpm generate:openapi` works.
- [ ] `openapi/openapi.json` is generated.
- [ ] Generated OpenAPI is valid JSON.
- [ ] Generated OpenAPI contains all required paths.

---

## 18. Orval and generated client

- [ ] `orval.config.ts` exists.
- [ ] Orval uses `openapi/openapi.json`.
- [ ] Axios client is generated.
- [ ] TanStack Query hooks are generated.
- [ ] TypeScript models are generated.
- [ ] Zod schemas are generated where supported.
- [ ] Generated files live under `packages/api-client/src/generated`.
- [ ] Generated files are committed.
- [ ] Generated files are not edited manually.
- [ ] Frontend uses generated hooks.
- [ ] Frontend does not duplicate API models manually.
- [ ] `pnpm generate:api` works.

---

## 19. Frontend architecture

- [ ] Frontend uses React.
- [ ] Frontend uses Vite.
- [ ] Frontend is managed by Nx.
- [ ] Frontend uses TanStack Query.
- [ ] Frontend uses React Hook Form.
- [ ] Frontend uses Zod.
- [ ] Frontend uses Axios through generated client/mutator.
- [ ] Frontend uses shadcn/ui.
- [ ] Frontend is a single page.
- [ ] React Router is not installed or used.
- [ ] No global state library is installed.
- [ ] No charting library is installed.
- [ ] No optimistic financial state update is used.

---

## 20. Market UI

- [ ] Market question is visible.
- [ ] Market status is visible.
- [ ] YES probability is visible.
- [ ] NO probability is visible.
- [ ] Probabilities are formatted as percentages.
- [ ] Horizontal YES/NO probability bar is visible.
- [ ] Probability bar uses backend values.
- [ ] No historical chart is present.

---

## 21. Trade UI

- [ ] YES/NO tabs exist.
- [ ] Shares input exists.
- [ ] Shares input accepts whole numbers only.
- [ ] Form validation is visible inline.
- [ ] Quote request uses 300 ms debounce.
- [ ] Invalid input does not send quote request.
- [ ] Previous quote is cleared when input changes.
- [ ] Quote loading state is visible.
- [ ] Quote error state is visible.
- [ ] Quote displays total cost.
- [ ] Quote displays average price.
- [ ] Quote displays price impact.
- [ ] Quote displays resulting YES probability.
- [ ] Price impact is visually legible.
- [ ] Insufficient collateral keeps quote visible.
- [ ] Insufficient collateral disables confirmation.

---

## 22. Confirmation dialog

- [ ] Confirmation dialog exists.
- [ ] Dialog displays outcome.
- [ ] Dialog displays shares.
- [ ] Dialog displays total cost.
- [ ] Dialog displays average price.
- [ ] Dialog displays price impact.
- [ ] Dialog displays current YES probability.
- [ ] Dialog displays resulting YES probability.
- [ ] Dialog displays remaining collateral.
- [ ] Trade request includes `marketVersion`.
- [ ] Duplicate submission is prevented.
- [ ] Execution state is visible.

---

## 23. Trade success UX

- [ ] Dialog closes after success.
- [ ] Success toast is shown.
- [ ] Shares input is cleared.
- [ ] Market query is invalidated.
- [ ] Portfolio query is invalidated.
- [ ] Quote state is cleared.
- [ ] Updated market values appear.
- [ ] Updated portfolio values appear.

---

## 24. Stale quote UX

- [ ] `QUOTE_STALE` closes dialog.
- [ ] Stale quote toast is shown.
- [ ] Market data is refreshed.
- [ ] Quote is refreshed.
- [ ] Trade is not automatically executed.
- [ ] User must confirm again.

---

## 25. Portfolio UI

- [ ] Collateral is visible.
- [ ] YES holdings are visible.
- [ ] NO holdings are visible.
- [ ] Payout if YES is visible.
- [ ] Payout if NO is visible.
- [ ] Backend-provided payout values are used.
- [ ] No profit/cost-basis UI is present.

---

## 26. Loading and failure UX

- [ ] Initial skeleton state exists.
- [ ] Market load failure shows retry.
- [ ] Portfolio load failure shows retry.
- [ ] Quote failure is inline.
- [ ] Trade failure is a toast.
- [ ] Network errors use safe user-facing text.
- [ ] Trade mutation has no automatic retry.
- [ ] Quote query has no automatic retry.
- [ ] GET queries use at most conservative retry behavior.

---

## 27. Styling and accessibility

- [ ] Dark theme is applied.
- [ ] No theme toggle exists.
- [ ] Desktop layout is clear.
- [ ] Layout does not overflow at narrower widths.
- [ ] Form fields have labels.
- [ ] Tabs are keyboard accessible.
- [ ] Dialog is keyboard accessible.
- [ ] Visible focus styles exist.
- [ ] Disabled states are clear.
- [ ] Error messages are not communicated by color alone.
- [ ] Contrast is readable.

---

## 28. Tests

### Backend domain

- [ ] Initial price test exists.
- [ ] Probability invariant test exists.
- [ ] Golden vector test exists.
- [ ] NO symmetry test exists.
- [ ] Directionality tests exist.
- [ ] Invalid input tests exist.
- [ ] Large valid quantity test exists.
- [ ] Input immutability test exists.

### Backend application

- [ ] Quote non-mutation test exists.
- [ ] Quote/trade agreement test exists.
- [ ] Successful YES trade test exists.
- [ ] Successful NO trade test exists.
- [ ] Stale quote non-mutation test exists.
- [ ] Insufficient collateral non-mutation test exists.
- [ ] Concurrency test exists.

### HTTP

- [ ] Market endpoint contract test exists.
- [ ] Portfolio endpoint contract test exists.
- [ ] Quote endpoint contract test exists.
- [ ] Validation error test exists.
- [ ] Stale quote status test exists.
- [ ] Insufficient collateral status test exists.
- [ ] Safe `500` test exists.

### Frontend

- [ ] Invalid shares test exists.
- [ ] Quote display test exists.
- [ ] Insufficient collateral test exists.
- [ ] Successful trade behavior test exists.
- [ ] Stale quote behavior test exists.
- [ ] Initial loading/error test exists.

---

## 29. Quality gates

- [ ] `pnpm generate:openapi` passes.
- [ ] `pnpm generate:api` passes.
- [ ] `pnpm lint` passes.
- [ ] `pnpm typecheck` passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm build` passes.
- [ ] Generated files are current.
- [ ] No failing tests are skipped.
- [ ] No required validation is bypassed.

---

## 30. README

- [ ] Project overview exists.
- [ ] Prerequisites are documented.
- [ ] Installation is documented.
- [ ] Development startup is documented.
- [ ] Test command is documented.
- [ ] Lint command is documented.
- [ ] Typecheck command is documented.
- [ ] Build command is documented.
- [ ] OpenAPI generation is documented.
- [ ] Orval generation is documented.
- [ ] Repository structure is documented.
- [ ] LMSR formulas are explained.
- [ ] Cost-function difference is explained.
- [ ] Numerical stability is explained.
- [ ] Price-impact definition is explained.
- [ ] Rounding strategy is explained.
- [ ] In-memory reset behavior is explained.
- [ ] Concurrency assumptions are explained.
- [ ] Limitations are documented.
- [ ] Future improvements are documented.
- [ ] AI-assisted development is disclosed.
- [ ] README commands have been verified.

---

## 31. Scope control

- [ ] One market only.
- [ ] One demo user only.
- [ ] No authentication.
- [ ] No database.
- [ ] No blockchain.
- [ ] No wallet.
- [ ] No multiple users.
- [ ] No multiple markets.
- [ ] No sell flow.
- [ ] No resolution.
- [ ] No redemption.
- [ ] No trade history.
- [ ] No cost basis.
- [ ] No historical chart.
- [ ] No WebSockets.
- [ ] No deployment infrastructure.
- [ ] No unapproved optional feature is present.

---

## 32. Final acceptance

The project is accepted only when:

- [ ] all required checklist items are complete;
- [ ] all quality gates pass;
- [ ] original task requirements are satisfied;
- [ ] approved technical decisions are implemented;
- [ ] documentation matches actual code;
- [ ] no material contradiction remains;
- [ ] no unapproved business logic has been introduced.
