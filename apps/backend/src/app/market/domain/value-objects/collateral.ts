import { InsufficientCollateralError } from "../errors/insufficient-collateral.error.js";

export const COLLATERAL_EPSILON = 1e-10;

export class Collateral {
  static create(value: number): Collateral {
    return new Collateral(value);
  }

  private constructor(readonly value: number) {
    if (!Number.isFinite(value) || value < -COLLATERAL_EPSILON) {
      throw new RangeError("Collateral must be finite and non-negative.");
    }
  }

  assertCanAfford(cost: number): void {
    if (!Number.isFinite(cost) || cost < 0) {
      throw new RangeError("Cost must be finite and non-negative.");
    }

    if (this.value + COLLATERAL_EPSILON < cost) {
      throw new InsufficientCollateralError(this.value, cost);
    }
  }

  subtract(cost: number): Collateral {
    this.assertCanAfford(cost);

    const nextValue = this.value - cost;

    return Collateral.create(Math.abs(nextValue) <= COLLATERAL_EPSILON ? 0 : nextValue);
  }
}
