import type { MarketRepository } from "../../domain/repositories/market.repository.js";
import type { PortfolioRepository } from "../../domain/repositories/portfolio.repository.js";
import { calculateQuote } from "../../domain/pricing/lmsr-pricing.js";
import { MarketVersion } from "../../domain/value-objects/market-version.js";
import type { Outcome } from "../../domain/value-objects/outcome.js";
import { Shares } from "../../domain/value-objects/shares.js";
import type { TradeLock } from "../concurrency/trade-lock.js";
import type { ExecutedTradeResult } from "../dto/executed-trade.result.js";
import { toMarketResult, toPortfolioResult, toTradeQuoteResult } from "./result-mappers.js";

export type ExecuteTradeCommand = {
  outcome: Outcome;
  shares: number;
  marketVersion: number;
};

export class ExecuteTradeUseCase {
  constructor(
    private readonly marketRepository: MarketRepository,
    private readonly portfolioRepository: PortfolioRepository,
    private readonly tradeLock: TradeLock
  ) {}

  async execute(command: ExecuteTradeCommand): Promise<ExecutedTradeResult> {
    return this.tradeLock.runExclusive(async () => {
      const market = await this.marketRepository.get();
      const portfolio = await this.portfolioRepository.get();
      const marketState = market.getState();
      const shares = Shares.create(command.shares);

      market.assertOpen();
      market.assertVersion(MarketVersion.create(command.marketVersion));

      const quote = calculateQuote({
        state: {
          b: marketState.b,
          qYes: marketState.qYes,
          qNo: marketState.qNo
        },
        outcome: command.outcome,
        shares: shares.value
      });

      portfolio.assertCanAfford(quote.cost);

      market.applyPurchase(command.outcome, shares);
      portfolio.applyPurchase(command.outcome, shares, quote.cost);

      await this.marketRepository.save(market);
      await this.portfolioRepository.save(portfolio);

      return {
        quote: toTradeQuoteResult(quote, marketState.version),
        market: toMarketResult(market),
        portfolio: toPortfolioResult(portfolio)
      };
    });
  }
}
