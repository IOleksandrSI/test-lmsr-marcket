import {
  INITIAL_PORTFOLIO_STATE,
  Portfolio,
  type PortfolioState
} from "../../domain/entities/portfolio.js";
import type { PortfolioRepository } from "../../domain/repositories/portfolio.repository.js";

export class InMemoryPortfolioRepository implements PortfolioRepository {
  private state: PortfolioState = { ...INITIAL_PORTFOLIO_STATE };

  get(): Promise<Portfolio> {
    return Promise.resolve(Portfolio.create({ ...this.state }));
  }

  save(portfolio: Portfolio): Promise<void> {
    this.state = { ...portfolio.getState() };

    return Promise.resolve();
  }
}
