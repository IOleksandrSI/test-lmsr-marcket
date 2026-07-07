import type { MarketRepository } from "../../domain/repositories/market.repository.js";
import type { MarketResult } from "../dto/market.result.js";
import { toMarketResult } from "./result-mappers.js";

export class GetMarketUseCase {
  constructor(private readonly marketRepository: MarketRepository) {}

  async execute(): Promise<MarketResult> {
    const market = await this.marketRepository.get();

    return toMarketResult(market);
  }
}
