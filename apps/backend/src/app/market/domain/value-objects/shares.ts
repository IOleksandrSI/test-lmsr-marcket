import { InvalidSharesError } from "../errors/invalid-shares.error.js";

export const MIN_SHARES = 1;
export const MAX_SHARES = 1000;

export class Shares {
  static create(value: number): Shares {
    return new Shares(value);
  }

  private constructor(readonly value: number) {
    if (
      !Number.isFinite(value) ||
      !Number.isInteger(value) ||
      value < MIN_SHARES ||
      value > MAX_SHARES
    ) {
      throw new InvalidSharesError(value);
    }
  }
}
