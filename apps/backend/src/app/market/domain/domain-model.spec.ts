import { InsufficientCollateralError } from "./errors/insufficient-collateral.error.js";
import { InvalidOutcomeError } from "./errors/invalid-outcome.error.js";
import { InvalidSharesError } from "./errors/invalid-shares.error.js";
import { MarketClosedError } from "./errors/market-closed.error.js";
import { StaleQuoteError } from "./errors/stale-quote.error.js";
import { INITIAL_MARKET_STATE, Market } from "./entities/market.js";
import { INITIAL_PORTFOLIO_STATE, Portfolio } from "./entities/portfolio.js";
import { Collateral } from "./value-objects/collateral.js";
import { MarketVersion } from "./value-objects/market-version.js";
import { createOutcome } from "./value-objects/outcome.js";
import { Shares } from "./value-objects/shares.js";

describe("domain model", () => {
  describe("Market", () => {
    it("applies YES purchases by incrementing qYes and version", () => {
      const market = Market.create(INITIAL_MARKET_STATE);

      market.applyPurchase("YES", Shares.create(10));

      expect(market.getState()).toMatchObject({
        qYes: 10,
        qNo: 0,
        version: 1
      });
    });

    it("applies NO purchases by incrementing qNo and version", () => {
      const market = Market.create(INITIAL_MARKET_STATE);

      market.applyPurchase("NO", Shares.create(7));

      expect(market.getState()).toMatchObject({
        qYes: 0,
        qNo: 7,
        version: 1
      });
    });

    it("rejects closed market purchases", () => {
      const market = Market.create({ ...INITIAL_MARKET_STATE, status: "CLOSED" });

      expect(() => market.applyPurchase("YES", Shares.create(1))).toThrow(MarketClosedError);
    });

    it("rejects stale market versions", () => {
      const market = Market.create({ ...INITIAL_MARKET_STATE, version: 2 });

      expect(() => market.assertVersion(MarketVersion.create(1))).toThrow(StaleQuoteError);
      expect(() => market.assertVersion(MarketVersion.create(2))).not.toThrow();
    });

    it("does not expose mutable state references", () => {
      const market = Market.create(INITIAL_MARKET_STATE);
      const state = market.getState();
      state.qYes = 100;

      expect(market.getState().qYes).toBe(0);
    });

    it("enforces aggregate invariants", () => {
      expect(() => Market.create({ ...INITIAL_MARKET_STATE, b: 0 })).toThrow(RangeError);
      expect(() => Market.create({ ...INITIAL_MARKET_STATE, qYes: -1 })).toThrow(RangeError);
      expect(() => Market.create({ ...INITIAL_MARKET_STATE, version: -1 })).toThrow(RangeError);
    });
  });

  describe("Portfolio", () => {
    it("applies YES purchases by subtracting collateral and incrementing YES holdings", () => {
      const portfolio = Portfolio.create(INITIAL_PORTFOLIO_STATE);

      portfolio.applyPurchase("YES", Shares.create(10), 5.25);

      expect(portfolio.getState()).toEqual({
        collateral: 994.75,
        yesShares: 10,
        noShares: 0
      });
    });

    it("applies NO purchases by subtracting collateral and incrementing NO holdings", () => {
      const portfolio = Portfolio.create(INITIAL_PORTFOLIO_STATE);

      portfolio.applyPurchase("NO", Shares.create(8), 4.5);

      expect(portfolio.getState()).toEqual({
        collateral: 995.5,
        yesShares: 0,
        noShares: 8
      });
    });

    it("rejects purchases with insufficient collateral", () => {
      const portfolio = Portfolio.create({ collateral: 3, yesShares: 0, noShares: 0 });

      expect(() => portfolio.applyPurchase("YES", Shares.create(10), 4)).toThrow(InsufficientCollateralError);
      expect(portfolio.getState()).toEqual({ collateral: 3, yesShares: 0, noShares: 0 });
    });

    it("returns payout fields equal to holdings", () => {
      const portfolio = Portfolio.create({ collateral: 900, yesShares: 12, noShares: 4 });

      expect(portfolio.getPayoutIfYes()).toBe(12);
      expect(portfolio.getPayoutIfNo()).toBe(4);
    });

    it("does not expose mutable state references", () => {
      const portfolio = Portfolio.create(INITIAL_PORTFOLIO_STATE);
      const state = portfolio.getState();
      state.collateral = 0;

      expect(portfolio.getState().collateral).toBe(1000);
    });

    it("enforces aggregate invariants", () => {
      expect(() => Portfolio.create({ collateral: -1, yesShares: 0, noShares: 0 })).toThrow(RangeError);
      expect(() => Portfolio.create({ collateral: 1, yesShares: -1, noShares: 0 })).toThrow(RangeError);
      expect(() => Portfolio.create({ collateral: 1, yesShares: 0, noShares: -1 })).toThrow(RangeError);
    });
  });

  describe("value objects", () => {
    it("validates outcomes", () => {
      expect(createOutcome("YES")).toBe("YES");
      expect(createOutcome("NO")).toBe("NO");
      expect(() => createOutcome("MAYBE")).toThrow(InvalidOutcomeError);
    });

    it("validates shares", () => {
      expect(Shares.create(1).value).toBe(1);
      expect(Shares.create(1000).value).toBe(1000);

      for (const value of [0, -1, 1.5, 1001, Number.NaN, Number.POSITIVE_INFINITY]) {
        expect(() => Shares.create(value)).toThrow(InvalidSharesError);
      }
    });

    it("validates collateral and affordability", () => {
      const collateral = Collateral.create(10);

      expect(collateral.subtract(4).value).toBe(6);
      expect(() => collateral.assertCanAfford(11)).toThrow(InsufficientCollateralError);
      expect(() => Collateral.create(Number.NaN)).toThrow(RangeError);
      expect(() => Collateral.create(-1)).toThrow(RangeError);
    });

    it("validates market versions", () => {
      const version = MarketVersion.create(1);

      expect(version.value).toBe(1);
      expect(version.next().value).toBe(2);
      expect(version.equals(MarketVersion.create(1))).toBe(true);
      expect(version.equals(MarketVersion.create(2))).toBe(false);
      expect(() => MarketVersion.create(-1)).toThrow(RangeError);
      expect(() => MarketVersion.create(1.5)).toThrow(RangeError);
    });
  });
});
