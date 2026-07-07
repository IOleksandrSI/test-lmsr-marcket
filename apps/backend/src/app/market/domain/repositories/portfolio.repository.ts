import type { Portfolio } from "../entities/portfolio.js";

export interface PortfolioRepository {
  get(): Promise<Portfolio>;
  save(portfolio: Portfolio): Promise<void>;
}
