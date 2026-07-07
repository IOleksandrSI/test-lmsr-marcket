export interface TradeLock {
  runExclusive<T>(operation: () => Promise<T>): Promise<T>;
}
