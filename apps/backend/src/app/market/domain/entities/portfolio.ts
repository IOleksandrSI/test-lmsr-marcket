import type { Outcome } from "../value-objects/outcome.js";
import { Collateral } from "../value-objects/collateral.js";
import type { Shares } from "../value-objects/shares.js";

export type PortfolioState = {
  collateral: number;
  yesShares: number;
  noShares: number;
};

export const INITIAL_PORTFOLIO_STATE: PortfolioState = {
  collateral: 1000,
  yesShares: 0,
  noShares: 0
};

export class Portfolio {
  static create(state: PortfolioState): Portfolio {
    return new Portfolio(state);
  }

  private state: PortfolioState;

  private constructor(state: PortfolioState) {
    assertValidPortfolioState(state);
    this.state = { ...state };
  }

  getState(): PortfolioState {
    return { ...this.state };
  }

  assertCanAfford(cost: number): void {
    Collateral.create(this.state.collateral).assertCanAfford(cost);
  }

  applyPurchase(outcome: Outcome, shares: Shares, cost: number): void {
    const collateral = Collateral.create(this.state.collateral).subtract(cost);

    this.state =
      outcome === "YES"
        ? { ...this.state, collateral: collateral.value, yesShares: this.state.yesShares + shares.value }
        : { ...this.state, collateral: collateral.value, noShares: this.state.noShares + shares.value };
  }

  getPayoutIfYes(): number {
    return this.state.yesShares;
  }

  getPayoutIfNo(): number {
    return this.state.noShares;
  }
}

function assertValidPortfolioState(state: PortfolioState): void {
  Collateral.create(state.collateral);

  if (!Number.isFinite(state.yesShares) || state.yesShares < 0) {
    throw new RangeError("YES shares must be finite and non-negative.");
  }

  if (!Number.isFinite(state.noShares) || state.noShares < 0) {
    throw new RangeError("NO shares must be finite and non-negative.");
  }
}
