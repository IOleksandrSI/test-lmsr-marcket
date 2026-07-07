export class InvalidOutcomeError extends Error {
  constructor(value: unknown) {
    super(`Invalid outcome: ${String(value)}`);
    this.name = "InvalidOutcomeError";
  }
}
