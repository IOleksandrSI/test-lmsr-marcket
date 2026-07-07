import type { Outcome } from "../value-objects/outcome.js";

export type { Outcome };

export type LmsrState = {
  b: number;
  qYes: number;
  qNo: number;
};

export type QuoteInput = {
  state: LmsrState;
  outcome: Outcome;
  shares: number;
};

export type LmsrPrices = {
  pYes: number;
  pNo: number;
};

export type TradeQuote = {
  cost: number;
  avgPrice: number;
  priceImpact: number;
  newPriceYes: number;
};
