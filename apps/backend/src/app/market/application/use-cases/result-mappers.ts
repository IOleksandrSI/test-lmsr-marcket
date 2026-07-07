import type { Market } from "../../domain/entities/market.js";
import type { Portfolio } from "../../domain/entities/portfolio.js";
import { calculatePrices } from "../../domain/pricing/lmsr-pricing.js";
import type { TradeQuote } from "../../domain/pricing/lmsr.types.js";
import type { MarketResult } from "../dto/market.result.js";
import type { PortfolioResult } from "../dto/portfolio.result.js";
import type { TradeQuoteResult } from "../dto/trade-quote.result.js";

export function toMarketResult(market: Market): MarketResult {
  const state = market.getState();
  const prices = calculatePrices({
    b: state.b,
    qYes: state.qYes,
    qNo: state.qNo
  });

  return {
    question: state.question,
    b: state.b,
    qYes: state.qYes,
    qNo: state.qNo,
    pYes: prices.pYes,
    pNo: prices.pNo,
    status: state.status,
    marketVersion: state.version
  };
}

export function toPortfolioResult(portfolio: Portfolio): PortfolioResult {
  const state = portfolio.getState();

  return {
    collateral: state.collateral,
    yesShares: state.yesShares,
    noShares: state.noShares,
    payoutIfYes: portfolio.getPayoutIfYes(),
    payoutIfNo: portfolio.getPayoutIfNo()
  };
}

export function toTradeQuoteResult(quote: TradeQuote, marketVersion: number): TradeQuoteResult {
  return {
    ...quote,
    marketVersion
  };
}
