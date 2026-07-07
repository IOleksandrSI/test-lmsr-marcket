export class MarketClosedError extends Error {
  constructor() {
    super("Market is closed.");
    this.name = "MarketClosedError";
  }
}
