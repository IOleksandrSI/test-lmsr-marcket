import type { MarketStatus } from "../../domain/entities/market.js";

export type MarketResult = {
  question: string;
  b: number;
  qYes: number;
  qNo: number;
  pYes: number;
  pNo: number;
  status: MarketStatus;
  marketVersion: number;
};
