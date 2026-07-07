import { MarketClosedError } from "../errors/market-closed.error.js";
import { StaleQuoteError } from "../errors/stale-quote.error.js";
import type { Outcome } from "../value-objects/outcome.js";
import type { MarketVersion } from "../value-objects/market-version.js";
import type { Shares } from "../value-objects/shares.js";

export type MarketStatus = "OPEN" | "CLOSED";

export type MarketState = {
  id: string;
  question: string;
  b: number;
  qYes: number;
  qNo: number;
  status: MarketStatus;
  version: number;
};

export const INITIAL_MARKET_STATE: MarketState = {
  id: "btc-above-100k-2026",
  question: "Will BTC close above $100,000 on 31 Dec 2026?",
  b: 100,
  qYes: 0,
  qNo: 0,
  status: "OPEN",
  version: 0
};

export class Market {
  static create(state: MarketState): Market {
    return new Market(state);
  }

  private state: MarketState;

  private constructor(state: MarketState) {
    assertValidMarketState(state);
    this.state = { ...state };
  }

  getState(): MarketState {
    return { ...this.state };
  }

  assertOpen(): void {
    if (this.state.status !== "OPEN") {
      throw new MarketClosedError();
    }
  }

  assertVersion(expectedVersion: MarketVersion): void {
    if (this.state.version !== expectedVersion.value) {
      throw new StaleQuoteError(expectedVersion.value, this.state.version);
    }
  }

  applyPurchase(outcome: Outcome, shares: Shares): void {
    this.assertOpen();

    this.state =
      outcome === "YES"
        ? { ...this.state, qYes: this.state.qYes + shares.value, version: this.state.version + 1 }
        : { ...this.state, qNo: this.state.qNo + shares.value, version: this.state.version + 1 };
  }
}

function assertValidMarketState(state: MarketState): void {
  if (state.id.length === 0) {
    throw new RangeError("Market id is required.");
  }

  if (state.question.length === 0) {
    throw new RangeError("Market question is required.");
  }

  if (!Number.isFinite(state.b) || state.b <= 0) {
    throw new RangeError("Market liquidity must be finite and greater than 0.");
  }

  if (!Number.isFinite(state.qYes) || state.qYes < 0) {
    throw new RangeError("YES quantity must be finite and non-negative.");
  }

  if (!Number.isFinite(state.qNo) || state.qNo < 0) {
    throw new RangeError("NO quantity must be finite and non-negative.");
  }

  if (!Number.isFinite(state.version) || !Number.isInteger(state.version) || state.version < 0) {
    throw new RangeError("Market version must be a non-negative integer.");
  }

  if (state.status !== "OPEN" && state.status !== "CLOSED") {
    throw new RangeError("Market status is invalid.");
  }
}
