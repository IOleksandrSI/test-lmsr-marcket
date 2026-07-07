import {
  INITIAL_MARKET_STATE,
  Market,
  type MarketState
} from "../../domain/entities/market.js";
import type { MarketRepository } from "../../domain/repositories/market.repository.js";

export class InMemoryMarketRepository implements MarketRepository {
  private state: MarketState = { ...INITIAL_MARKET_STATE };

  get(): Promise<Market> {
    return Promise.resolve(Market.create({ ...this.state }));
  }

  save(market: Market): Promise<void> {
    this.state = { ...market.getState() };

    return Promise.resolve();
  }
}
