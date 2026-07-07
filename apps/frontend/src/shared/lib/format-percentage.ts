export const formatPercentage = (value: number): string =>
  `${(value * 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}%`;
