export class StaleQuoteError extends Error {
  constructor(expectedVersion: number, currentVersion: number) {
    super(`Stale quote: expected market version ${expectedVersion}, current version ${currentVersion}.`);
    this.name = "StaleQuoteError";
  }
}
