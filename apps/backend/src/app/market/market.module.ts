import { Module } from "@nestjs/common";

import { ExecuteTradeUseCase } from "./application/use-cases/execute-trade.use-case.js";
import { GetMarketUseCase } from "./application/use-cases/get-market.use-case.js";
import { GetPortfolioUseCase } from "./application/use-cases/get-portfolio.use-case.js";
import { GetQuoteUseCase } from "./application/use-cases/get-quote.use-case.js";
import { InProcessTradeLock } from "./infrastructure/concurrency/in-process-trade-lock.js";
import { InMemoryMarketRepository } from "./infrastructure/repositories/in-memory-market.repository.js";
import { InMemoryPortfolioRepository } from "./infrastructure/repositories/in-memory-portfolio.repository.js";
import { MarketController } from "./presentation/controllers/market.controller.js";
import { PortfolioController } from "./presentation/controllers/portfolio.controller.js";
import { TradingController } from "./presentation/controllers/trading.controller.js";

@Module({
  controllers: [MarketController, PortfolioController, TradingController],
  providers: [
    InMemoryMarketRepository,
    InMemoryPortfolioRepository,
    InProcessTradeLock,
    {
      provide: GetMarketUseCase,
      useFactory: (marketRepository: InMemoryMarketRepository) => new GetMarketUseCase(marketRepository),
      inject: [InMemoryMarketRepository]
    },
    {
      provide: GetPortfolioUseCase,
      useFactory: (portfolioRepository: InMemoryPortfolioRepository) =>
        new GetPortfolioUseCase(portfolioRepository),
      inject: [InMemoryPortfolioRepository]
    },
    {
      provide: GetQuoteUseCase,
      useFactory: (marketRepository: InMemoryMarketRepository) => new GetQuoteUseCase(marketRepository),
      inject: [InMemoryMarketRepository]
    },
    {
      provide: ExecuteTradeUseCase,
      useFactory: (
        marketRepository: InMemoryMarketRepository,
        portfolioRepository: InMemoryPortfolioRepository,
        tradeLock: InProcessTradeLock
      ) => new ExecuteTradeUseCase(marketRepository, portfolioRepository, tradeLock),
      inject: [InMemoryMarketRepository, InMemoryPortfolioRepository, InProcessTradeLock]
    }
  ]
})
export class MarketModule {}
