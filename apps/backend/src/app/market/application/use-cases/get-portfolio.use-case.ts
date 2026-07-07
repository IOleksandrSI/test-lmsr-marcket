import type { PortfolioRepository } from "../../domain/repositories/portfolio.repository.js";
import type { PortfolioResult } from "../dto/portfolio.result.js";
import { toPortfolioResult } from "./result-mappers.js";

export class GetPortfolioUseCase {
  constructor(private readonly portfolioRepository: PortfolioRepository) {}

  async execute(): Promise<PortfolioResult> {
    const portfolio = await this.portfolioRepository.get();

    return toPortfolioResult(portfolio);
  }
}
