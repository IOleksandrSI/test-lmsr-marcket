import { InvalidOutcomeError } from "../errors/invalid-outcome.error.js";
import { InvalidSharesError } from "../errors/invalid-shares.error.js";
import { calculateCost, calculatePrices, calculateQuote, LMSR_LIQUIDITY } from "./lmsr-pricing.js";
import type { LmsrState, Outcome } from "./lmsr.types.js";

const EPSILON_DIGITS = 10;
const INITIAL_STATE: LmsrState = {
  b: LMSR_LIQUIDITY,
  qYes: 0,
  qNo: 0
};

const GOLDEN_YES_10 = {
  cost: 5.124947951362557,
  avgPrice: 0.5124947951362557,
  priceImpact: 2.4989590272511464,
  newPriceYes: 0.52497918747894
};

const SYMMETRY_NO_10 = {
  cost: 5.124947951362557,
  avgPrice: 0.5124947951362557,
  priceImpact: 2.4989590272511464,
  newPriceYes: 0.47502081252106
};

describe("LMSR pricing", () => {
  it("returns initial YES and NO prices of 0.5", () => {
    const prices = calculatePrices(INITIAL_STATE);

    expect(prices.pYes).toBeCloseTo(0.5, EPSILON_DIGITS);
    expect(prices.pNo).toBeCloseTo(0.5, EPSILON_DIGITS);
  });

  it("preserves the probability invariant", () => {
    const prices = calculatePrices({ b: LMSR_LIQUIDITY, qYes: 120, qNo: 35 });

    expect(prices.pYes + prices.pNo).toBeCloseTo(1, EPSILON_DIGITS);
    expect(prices.pYes).toBeGreaterThanOrEqual(0);
    expect(prices.pYes).toBeLessThanOrEqual(1);
    expect(prices.pNo).toBeGreaterThanOrEqual(0);
    expect(prices.pNo).toBeLessThanOrEqual(1);
  });

  it("matches the approved golden vector for buying 10 YES", () => {
    const quote = calculateQuote({
      state: INITIAL_STATE,
      outcome: "YES",
      shares: 10
    });

    expect(quote.cost).toBeCloseTo(GOLDEN_YES_10.cost, EPSILON_DIGITS);
    expect(quote.avgPrice).toBeCloseTo(GOLDEN_YES_10.avgPrice, EPSILON_DIGITS);
    expect(quote.priceImpact).toBeCloseTo(GOLDEN_YES_10.priceImpact, EPSILON_DIGITS);
    expect(quote.newPriceYes).toBeCloseTo(GOLDEN_YES_10.newPriceYes, EPSILON_DIGITS);
  });

  it("matches the approved symmetry vector for buying 10 NO", () => {
    const yesQuote = calculateQuote({
      state: INITIAL_STATE,
      outcome: "YES",
      shares: 10
    });
    const noQuote = calculateQuote({
      state: INITIAL_STATE,
      outcome: "NO",
      shares: 10
    });

    expect(noQuote.cost).toBeCloseTo(SYMMETRY_NO_10.cost, EPSILON_DIGITS);
    expect(noQuote.avgPrice).toBeCloseTo(SYMMETRY_NO_10.avgPrice, EPSILON_DIGITS);
    expect(noQuote.priceImpact).toBeCloseTo(SYMMETRY_NO_10.priceImpact, EPSILON_DIGITS);
    expect(noQuote.newPriceYes).toBeCloseTo(SYMMETRY_NO_10.newPriceYes, EPSILON_DIGITS);
    expect(yesQuote.cost).toBeCloseTo(noQuote.cost, EPSILON_DIGITS);
    expect(yesQuote.avgPrice).toBeCloseTo(noQuote.avgPrice, EPSILON_DIGITS);
    expect(yesQuote.newPriceYes).toBeCloseTo(1 - noQuote.newPriceYes, EPSILON_DIGITS);
  });

  it("moves YES probability in the expected direction", () => {
    const current = calculatePrices(INITIAL_STATE).pYes;

    expect(calculateQuote({ state: INITIAL_STATE, outcome: "YES", shares: 10 }).newPriceYes).toBeGreaterThan(
      current
    );
    expect(calculateQuote({ state: INITIAL_STATE, outcome: "NO", shares: 10 }).newPriceYes).toBeLessThan(
      current
    );
  });

  it("returns positive finite cost and average price within bounds", () => {
    const quote = calculateQuote({
      state: { b: LMSR_LIQUIDITY, qYes: 20, qNo: 15 },
      outcome: "YES",
      shares: 25
    });

    expect(quote.cost).toBeGreaterThan(0);
    expect(quote.cost).toBeLessThan(25);
    expect(quote.avgPrice).toBeGreaterThan(0);
    expect(quote.avgPrice).toBeLessThan(1);
    expect(Number.isFinite(quote.cost)).toBe(true);
    expect(Number.isFinite(quote.avgPrice)).toBe(true);
    expect(Number.isFinite(quote.priceImpact)).toBe(true);
    expect(Number.isFinite(quote.newPriceYes)).toBe(true);
  });

  it("charges a greater average execution price for larger same-direction trades", () => {
    const smallQuote = calculateQuote({ state: INITIAL_STATE, outcome: "YES", shares: 10 });
    const largeQuote = calculateQuote({ state: INITIAL_STATE, outcome: "YES", shares: 100 });

    expect(largeQuote.avgPrice).toBeGreaterThan(smallQuote.avgPrice);
  });

  it("does not mutate quote input state", () => {
    const state: LmsrState = { b: LMSR_LIQUIDITY, qYes: 5, qNo: 3 };
    const before = { ...state };

    calculateQuote({ state, outcome: "YES", shares: 10 });

    expect(state).toEqual(before);
  });

  it("is deterministic for repeated calls", () => {
    const input = {
      state: { b: LMSR_LIQUIDITY, qYes: 30, qNo: 40 },
      outcome: "NO" as const,
      shares: 50
    };

    expect(calculateQuote(input)).toEqual(calculateQuote(input));
  });

  it("rejects invalid liquidity", () => {
    expect(() => calculateCost({ b: 0, qYes: 0, qNo: 0 })).toThrow(RangeError);
    expect(() => calculateCost({ b: Number.POSITIVE_INFINITY, qYes: 0, qNo: 0 })).toThrow(RangeError);
  });

  it("rejects invalid market quantities", () => {
    expect(() => calculatePrices({ b: LMSR_LIQUIDITY, qYes: -1, qNo: 0 })).toThrow(RangeError);
    expect(() => calculatePrices({ b: LMSR_LIQUIDITY, qYes: 0, qNo: Number.NaN })).toThrow(RangeError);
  });

  it("rejects invalid shares", () => {
    const invalidShares = [0, -1, 1.5, 1001, Number.NaN, Number.POSITIVE_INFINITY];

    for (const shares of invalidShares) {
      expect(() => calculateQuote({ state: INITIAL_STATE, outcome: "YES", shares })).toThrow(InvalidSharesError);
    }
  });

  it("rejects invalid outcomes", () => {
    expect(() =>
      calculateQuote({
        state: INITIAL_STATE,
        outcome: "MAYBE" as Outcome,
        shares: 10
      })
    ).toThrow(InvalidOutcomeError);
  });

  it("keeps large approved quantities finite", () => {
    const state = { b: LMSR_LIQUIDITY, qYes: 10_000, qNo: 9_500 };
    const cost = calculateCost(state);
    const prices = calculatePrices(state);
    const quote = calculateQuote({ state, outcome: "NO", shares: 1000 });

    expect(Number.isFinite(cost)).toBe(true);
    expect(Number.isFinite(prices.pYes)).toBe(true);
    expect(Number.isFinite(prices.pNo)).toBe(true);
    expect(Number.isFinite(quote.cost)).toBe(true);
    expect(Number.isFinite(quote.avgPrice)).toBe(true);
    expect(Number.isFinite(quote.priceImpact)).toBe(true);
    expect(Number.isFinite(quote.newPriceYes)).toBe(true);
  });
});
