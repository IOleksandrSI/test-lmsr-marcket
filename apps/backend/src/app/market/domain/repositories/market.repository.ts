import type { Market } from "../entities/market.js";

export interface MarketRepository {
  get(): Promise<Market>;
  save(market: Market): Promise<void>;
}
