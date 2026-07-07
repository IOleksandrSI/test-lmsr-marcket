import { InvalidOutcomeError } from "../errors/invalid-outcome.error.js";
import { InvalidSharesError } from "../errors/invalid-shares.error.js";
import type { LmsrPrices, LmsrState, Outcome, QuoteInput, TradeQuote } from "./lmsr.types.js";

export const LMSR_LIQUIDITY = 100;
export const MAX_SHARES = 1000;

export function calculateCost(state: LmsrState): number {
  assertValidState(state);

  return state.b * logSumExp(state.qYes / state.b, state.qNo / state.b);
}

export function calculatePrices(state: LmsrState): LmsrPrices {
  assertValidState(state);

  const difference = (state.qYes - state.qNo) / state.b;
  const pYes = logistic(difference);

  return {
    pYes,
    pNo: 1 - pYes
  };
}

export function calculateQuote(input: QuoteInput): TradeQuote {
  assertValidState(input.state);
  assertValidOutcome(input.outcome);
  assertValidShares(input.shares);

  const before = calculateCost(input.state);
  const afterState = nextState(input.state, input.outcome, input.shares);
  const after = calculateCost(afterState);
  const cost = after - before;
  const avgPrice = cost / input.shares;
  const currentPrices = calculatePrices(input.state);
  const currentOutcomePrice = input.outcome === "YES" ? currentPrices.pYes : currentPrices.pNo;
  const priceImpact = ((avgPrice - currentOutcomePrice) / currentOutcomePrice) * 100;
  const newPriceYes = calculatePrices(afterState).pYes;

  return {
    cost,
    avgPrice,
    priceImpact,
    newPriceYes
  };
}

function nextState(state: LmsrState, outcome: Outcome, shares: number): LmsrState {
  return outcome === "YES"
    ? { ...state, qYes: state.qYes + shares }
    : { ...state, qNo: state.qNo + shares };
}

function logSumExp(a: number, b: number): number {
  const max = Math.max(a, b);

  return max + Math.log(Math.exp(a - max) + Math.exp(b - max));
}

function logistic(value: number): number {
  if (value >= 0) {
    const expNegative = Math.exp(-value);

    return 1 / (1 + expNegative);
  }

  const expPositive = Math.exp(value);

  return expPositive / (1 + expPositive);
}

function assertValidState(state: LmsrState): void {
  if (!Number.isFinite(state.b) || state.b <= 0) {
    throw new RangeError("LMSR liquidity parameter must be finite and greater than 0.");
  }

  if (!Number.isFinite(state.qYes) || state.qYes < 0) {
    throw new RangeError("YES quantity must be finite and non-negative.");
  }

  if (!Number.isFinite(state.qNo) || state.qNo < 0) {
    throw new RangeError("NO quantity must be finite and non-negative.");
  }
}

function assertValidOutcome(outcome: Outcome): void {
  if (outcome !== "YES" && outcome !== "NO") {
    throw new InvalidOutcomeError(outcome);
  }
}

function assertValidShares(shares: number): void {
  if (!Number.isFinite(shares) || !Number.isInteger(shares) || shares < 1 || shares > MAX_SHARES) {
    throw new InvalidSharesError(shares);
  }
}
