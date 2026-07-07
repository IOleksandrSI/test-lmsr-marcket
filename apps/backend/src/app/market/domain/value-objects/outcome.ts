import { InvalidOutcomeError } from "../errors/invalid-outcome.error.js";

export type Outcome = "YES" | "NO";

export function createOutcome(value: unknown): Outcome {
  if (value === "YES" || value === "NO") {
    return value;
  }

  throw new InvalidOutcomeError(value);
}

export function isOutcome(value: unknown): value is Outcome {
  return value === "YES" || value === "NO";
}
