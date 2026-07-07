import { StaleQuoteError } from "../../domain/errors/stale-quote.error.js";
import { InMemoryMarketRepository } from "../repositories/in-memory-market.repository.js";
import { InMemoryPortfolioRepository } from "../repositories/in-memory-portfolio.repository.js";
import { ExecuteTradeUseCase } from "../../application/use-cases/execute-trade.use-case.js";
import { InProcessTradeLock } from "./in-process-trade-lock.js";

describe("InProcessTradeLock", () => {
  it("serializes same-version concurrent trades so exactly one commits", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    const tradeUseCase = new ExecuteTradeUseCase(
      marketRepository,
      portfolioRepository,
      new InProcessTradeLock()
    );

    const results = await Promise.allSettled([
      tradeUseCase.execute({ outcome: "YES", shares: 10, marketVersion: 0 }),
      tradeUseCase.execute({ outcome: "NO", shares: 10, marketVersion: 0 })
    ]);
    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result): result is PromiseRejectedResult => result.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    const staleReason: unknown = rejected[0]?.reason;
    expect(staleReason).toBeInstanceOf(StaleQuoteError);
    expect((await marketRepository.get()).getState().version).toBe(1);

    const market = (await marketRepository.get()).getState();
    const portfolio = (await portfolioRepository.get()).getState();
    const totalMarketShares = market.qYes + market.qNo;
    const totalPortfolioShares = portfolio.yesShares + portfolio.noShares;

    expect(totalMarketShares).toBe(10);
    expect(totalPortfolioShares).toBe(10);
    expect(portfolio.collateral).toBeLessThan(1000);
  });

  it("releases the lock after a failed trade", async () => {
    const marketRepository = new InMemoryMarketRepository();
    const portfolioRepository = new InMemoryPortfolioRepository();
    const tradeUseCase = new ExecuteTradeUseCase(
      marketRepository,
      portfolioRepository,
      new InProcessTradeLock()
    );

    await tradeUseCase.execute({ outcome: "YES", shares: 10, marketVersion: 0 });
    await expect(tradeUseCase.execute({ outcome: "NO", shares: 10, marketVersion: 0 })).rejects.toThrow(
      StaleQuoteError
    );

    const result = await tradeUseCase.execute({ outcome: "NO", shares: 5, marketVersion: 1 });

    expect(result.market.marketVersion).toBe(2);
    expect(result.market.qYes).toBe(10);
    expect(result.market.qNo).toBe(5);
    expect(result.portfolio.yesShares).toBe(10);
    expect(result.portfolio.noShares).toBe(5);
  });

  it("releases the lock when the protected operation throws", async () => {
    const lock = new InProcessTradeLock();

    await expect(
      lock.runExclusive(() => Promise.reject(new Error("failure")))
    ).rejects.toThrow("failure");

    await expect(lock.runExclusive(() => Promise.resolve("released"))).resolves.toBe("released");
  });
});
