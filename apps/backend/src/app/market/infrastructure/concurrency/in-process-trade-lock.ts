import type { TradeLock } from "../../application/concurrency/trade-lock.js";

export class InProcessTradeLock implements TradeLock {
  private queue: Promise<void> = Promise.resolve();

  async runExclusive<T>(operation: () => Promise<T>): Promise<T> {
    const previous = this.queue;
    let releaseCurrent!: () => void;

    this.queue = new Promise<void>((resolve) => {
      releaseCurrent = resolve;
    });

    await previous;

    try {
      return await operation();
    } finally {
      releaseCurrent();
    }
  }
}
