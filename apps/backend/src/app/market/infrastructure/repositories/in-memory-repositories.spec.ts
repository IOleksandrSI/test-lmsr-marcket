import { INITIAL_MARKET_STATE } from "../../domain/entities/market.js";
import { INITIAL_PORTFOLIO_STATE } from "../../domain/entities/portfolio.js";
import { Shares } from "../../domain/value-objects/shares.js";
import { InMemoryMarketRepository } from "./in-memory-market.repository.js";
import { InMemoryPortfolioRepository } from "./in-memory-portfolio.repository.js";

describe("in-memory repositories", () => {
  describe("InMemoryMarketRepository", () => {
    it("initializes the approved default market state", async () => {
      const repository = new InMemoryMarketRepository();

      expect((await repository.get()).getState()).toEqual(INITIAL_MARKET_STATE);
    });

    it("retrieves saved market state", async () => {
      const repository = new InMemoryMarketRepository();
      const market = await repository.get();

      market.applyPurchase("YES", Shares.create(10));
      await repository.save(market);

      expect((await repository.get()).getState()).toEqual({
        ...INITIAL_MARKET_STATE,
        qYes: 10,
        version: 1
      });
    });

    it("does not expose mutable aggregate references", async () => {
      const repository = new InMemoryMarketRepository();
      const firstRead = await repository.get();

      firstRead.applyPurchase("NO", Shares.create(3));

      expect((await repository.get()).getState()).toEqual(INITIAL_MARKET_STATE);
    });

    it("saves complete aggregate state without retaining caller references", async () => {
      const repository = new InMemoryMarketRepository();
      const market = await repository.get();
      market.applyPurchase("YES", Shares.create(4));

      await repository.save(market);
      market.applyPurchase("YES", Shares.create(4));

      expect((await repository.get()).getState()).toEqual({
        ...INITIAL_MARKET_STATE,
        qYes: 4,
        version: 1
      });
    });
  });

  describe("InMemoryPortfolioRepository", () => {
    it("initializes the approved default portfolio state", async () => {
      const repository = new InMemoryPortfolioRepository();

      expect((await repository.get()).getState()).toEqual(INITIAL_PORTFOLIO_STATE);
    });

    it("retrieves saved portfolio state", async () => {
      const repository = new InMemoryPortfolioRepository();
      const portfolio = await repository.get();

      portfolio.applyPurchase("NO", Shares.create(5), 2.5);
      await repository.save(portfolio);

      expect((await repository.get()).getState()).toEqual({
        collateral: 997.5,
        yesShares: 0,
        noShares: 5
      });
    });

    it("does not expose mutable aggregate references", async () => {
      const repository = new InMemoryPortfolioRepository();
      const firstRead = await repository.get();

      firstRead.applyPurchase("YES", Shares.create(2), 1);

      expect((await repository.get()).getState()).toEqual(INITIAL_PORTFOLIO_STATE);
    });

    it("saves complete aggregate state without retaining caller references", async () => {
      const repository = new InMemoryPortfolioRepository();
      const portfolio = await repository.get();
      portfolio.applyPurchase("NO", Shares.create(2), 1);

      await repository.save(portfolio);
      portfolio.applyPurchase("NO", Shares.create(2), 1);

      expect((await repository.get()).getState()).toEqual({
        collateral: 999,
        yesShares: 0,
        noShares: 2
      });
    });
  });
});
