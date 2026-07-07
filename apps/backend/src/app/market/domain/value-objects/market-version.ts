export class MarketVersion {
  static create(value: number): MarketVersion {
    return new MarketVersion(value);
  }

  private constructor(readonly value: number) {
    if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
      throw new RangeError("Market version must be a non-negative integer.");
    }
  }

  next(): MarketVersion {
    return MarketVersion.create(this.value + 1);
  }

  equals(other: MarketVersion): boolean {
    return this.value === other.value;
  }
}
