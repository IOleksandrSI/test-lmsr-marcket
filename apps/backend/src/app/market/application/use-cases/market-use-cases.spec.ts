import { InsufficientCollateralError } from "../../domain/errors/insufficient-collateral.error.js";
import { MarketClosedError } from "../../domain/errors/market-closed.error.js";
import { StaleQuoteError } from "../../domain/errors/stale-quote.error.js";
import { INITIAL_MARKET_STATE, Market } from "../../domain/entities/market.js";
import { Portfolio } from "../../domain/entities/portfolio.js";
import { InMemoryMarketRepository } from "../../infrastructure/repositories/in-memory-market.repository.js";
import { InMemoryPortfolioRepository } from "../../infrastructure/repositories/in-memory-portfolio.repository.js";
import { InProcessTradeLock } from "../../infrastructure/concurrency/in-process-trade-lock.js";
import { ExecuteTradeUseCase } from "./execute-trade.use-case.js";
import { GetMarketUseCase } from "./get-market.use-case.js";
import { GetPortfolioUseCase } from "./get-portfolio.use-case.js";
import { GetQuoteUseCase } from "./get-quote.use-case.js";

describe("market use cases", () => {
  it("GetMarketUseCase returns current LMSR probabilities without mutating state", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const useCase = new GetMarketUseCase(marketRepository);

    const result = await useCase.execute();

    expect(result).toMatchObject({
      question: INITIAL_MARKET_STATE.question,
      b: 100,
      qYes: 0,
      qNo: 0,
      pYes: 0.5,
      pNo: 0.5,
      status: "OPEN",
      marketVersion: 0
    });
    expect((await marketRepository.get()).getState()).toEqual(INITIAL_MARKET_STATE);
  });

  it("GetPortfolioUseCase returns payout fields without mutating state", async () => {
    const portfolioRepository = new InMemoryPortfolioRepository();
    const useCase = new GetPortfolioUseCase(portfolioRepository);

    const result = await useCase.execute();

    expect(result).toEqual({
      collateral: 1000,
      yesShares: 0,
      noShares: 0,
      payoutIfYes: 0,
      payoutIfNo: 0
    });
    expect((await portfolioRepository.get()).getState()).toEqual({
      collateral: 1000,
      yesShares: 0,
      noShares: 0
    });
  });

  it("GetQuoteUseCase does not mutate market and ignores insufficient collateral", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    await portfolioRepository.save(Portfolio.create({ collateral: 1, yesShares: 0, noShares: 0 }));
    const useCase = new GetQuoteUseCase(marketRepository);

    const quote = await useCase.execute({ outcome: "YES", shares: 10 });

    expect(quote.cost).toBeCloseTo(5.124947951362557, 10);
    expect(quote.marketVersion).toBe(0);
    expect((await marketRepository.get()).getState()).toEqual(INITIAL_MARKET_STATE);
    expect((await portfolioRepository.get()).getState()).toEqual({ collateral: 1, yesShares: 0, noShares: 0 });
  });

  it("ExecuteTradeUseCase executes a YES trade consistently with an immediate quote", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    const quoteUseCase = new GetQuoteUseCase(marketRepository);
    const tradeUseCase = new ExecuteTradeUseCase(marketRepository, portfolioRepository, new InProcessTradeLock());

    const quote = await quoteUseCase.execute({ outcome: "YES", shares: 10 });
    const result = await tradeUseCase.execute({ outcome: "YES", shares: 10, marketVersion: quote.marketVersion });

    expect(result.quote).toEqual(quote);
    expect(result.market).toMatchObject({
      qYes: 10,
      qNo: 0,
      marketVersion: 1
    });
    expect(result.portfolio).toEqual({
      collateral: 1000 - quote.cost,
      yesShares: 10,
      noShares: 0,
      payoutIfYes: 10,
      payoutIfNo: 0
    });
  });

  it("ExecuteTradeUseCase executes a NO trade", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    const tradeUseCase = new ExecuteTradeUseCase(marketRepository, portfolioRepository, new InProcessTradeLock());

    const result = await tradeUseCase.execute({ outcome: "NO", shares: 10, marketVersion: 0 });

    expect(result.market).toMatchObject({
      qYes: 0,
      qNo: 10,
      marketVersion: 1
    });
    expect(result.market.pYes).toBeLessThan(0.5);
    expect(result.portfolio.noShares).toBe(10);
    expect(result.portfolio.payoutIfNo).toBe(10);
  });

  it("ExecuteTradeUseCase rejects closed markets without mutation", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    await marketRepository.save(Market.create({ ...INITIAL_MARKET_STATE, status: "CLOSED" }));
    const tradeUseCase = new ExecuteTradeUseCase(marketRepository, portfolioRepository, new InProcessTradeLock());

    await expect(tradeUseCase.execute({ outcome: "YES", shares: 10, marketVersion: 0 })).rejects.toThrow(
      MarketClosedError
    );
    expect((await marketRepository.get()).getState()).toEqual({ ...INITIAL_MARKET_STATE, status: "CLOSED" });
    expect((await portfolioRepository.get()).getState()).toEqual({
      collateral: 1000,
      yesShares: 0,
      noShares: 0
    });
  });

  it("ExecuteTradeUseCase rejects stale versions without mutation", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    const tradeUseCase = new ExecuteTradeUseCase(marketRepository, portfolioRepository, new InProcessTradeLock());

    await tradeUseCase.execute({ outcome: "YES", shares: 10, marketVersion: 0 });
    const marketBeforeFailure = (await marketRepository.get()).getState();
    const portfolioBeforeFailure = (await portfolioRepository.get()).getState();

    await expect(tradeUseCase.execute({ outcome: "NO", shares: 5, marketVersion: 0 })).rejects.toThrow(
      StaleQuoteError
    );
    expect((await marketRepository.get()).getState()).toEqual(marketBeforeFailure);
    expect((await portfolioRepository.get()).getState()).toEqual(portfolioBeforeFailure);
  });

  it("ExecuteTradeUseCase rejects insufficient collateral without mutation", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    await portfolioRepository.save(Portfolio.create({ collateral: 1, yesShares: 0, noShares: 0 }));
    const tradeUseCase = new ExecuteTradeUseCase(marketRepository, portfolioRepository, new InProcessTradeLock());

    await expect(tradeUseCase.execute({ outcome: "YES", shares: 10, marketVersion: 0 })).rejects.toThrow(
      InsufficientCollateralError
    );
    expect((await marketRepository.get()).getState()).toEqual(INITIAL_MARKET_STATE);
    expect((await portfolioRepository.get()).getState()).toEqual({ collateral: 1, yesShares: 0, noShares: 0 });
  });
});
