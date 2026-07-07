import { calculateQuote } from "../../domain/pricing/lmsr-pricing.js";
import type { Outcome } from "../../domain/value-objects/outcome.js";
import { Shares } from "../../domain/value-objects/shares.js";
import type { MarketRepository } from "../../domain/repositories/market.repository.js";
import type { TradeQuoteResult } from "../dto/trade-quote.result.js";
import { toTradeQuoteResult } from "./result-mappers.js";

export type GetQuoteCommand = {
  outcome: Outcome;
  shares: number;
};

export class GetQuoteUseCase {
  constructor(private readonly marketRepository: MarketRepository) {}

  async execute(command: GetQuoteCommand): Promise<TradeQuoteResult> {
    const market = await this.marketRepository.get();
    const state = market.getState();
    market.assertOpen();

    const quote = calculateQuote({
      state: {
        b: state.b,
        qYes: state.qYes,
        qNo: state.qNo
      },
      outcome: command.outcome,
      shares: Shares.create(command.shares).value
    });

    return toTradeQuoteResult(quote, state.version);
  }
}
