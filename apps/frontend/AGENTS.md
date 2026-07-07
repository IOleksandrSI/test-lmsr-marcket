# Frontend AGENTS.md

## Scope

These instructions apply to `apps/frontend/**`.

Read the root `AGENTS.md` and relevant approved documents before editing.

## Required frontend stack

- React.
- Vite.
- TypeScript strict mode.
- shadcn/ui.
- TanStack Query.
- React Hook Form.
- Zod.
- Axios through the Orval-generated client.
- Vitest and React Testing Library.

## Required behavior

- One page only.
- No React Router.
- Market panel.
- Horizontal YES/NO probability bar.
- Trade panel with YES/NO tabs.
- Integer shares input from 1 to 1000.
- 300 ms debounced quote.
- Quote summary.
- Confirmation dialog.
- Portfolio panel.
- Stale quote reconfirmation.
- Dark theme without a theme switch.

## Source-of-truth rules

- Backend is authoritative for all LMSR pricing.
- Do not implement LMSR formulas in frontend code.
- Do not duplicate API request or response types.
- Use generated Orval hooks and models.
- Do not use optimistic financial state updates.
- Backend-provided payout fields must be displayed directly.

Frontend may calculate only display-safe values such as:

```text
remainingCollateral = portfolio.collateral - quote.cost
```

## State management

- TanStack Query for server state.
- React Hook Form for trade form state.
- No Redux, Zustand, MobX, or other global state library.

## Error behavior

- Validation errors: inline.
- Quote errors: inline.
- Trade errors: toast.
- `QUOTE_STALE`: close dialog, refresh market and quote, show toast, require confirmation again.
- Never expose raw Axios errors.

## Testing

Use Vitest and React Testing Library.

Prioritize:

- invalid shares;
- quote display;
- insufficient collateral;
- successful trade;
- stale quote;
- loading and retry states.

## Validation commands

```bash
pnpm nx lint frontend
pnpm nx typecheck frontend
pnpm nx test frontend
pnpm nx build frontend
```
