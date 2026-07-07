export class InvalidSharesError extends Error {
  constructor(value: unknown) {
    super(`Invalid shares: ${String(value)}`);
    this.name = "InvalidSharesError";
  }
}
