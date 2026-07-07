export class InsufficientCollateralError extends Error {
  constructor(collateral: number, required: number) {
    super(`Insufficient collateral: ${collateral} available, ${required} required.`);
    this.name = "InsufficientCollateralError";
  }
}
