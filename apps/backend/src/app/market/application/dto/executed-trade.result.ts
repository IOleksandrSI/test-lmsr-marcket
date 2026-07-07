import type { MarketResult } from "./market.result.js";
import type { PortfolioResult } from "./portfolio.result.js";
import type { TradeQuoteResult } from "./trade-quote.result.js";

export type ExecutedTradeResult = {
  quote: TradeQuoteResult;
  market: MarketResult;
  portfolio: PortfolioResult;
};
