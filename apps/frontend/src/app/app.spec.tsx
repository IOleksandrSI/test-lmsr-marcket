import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  useMarketControllerGetMarket,
  usePortfolioControllerGetPortfolio,
  useTradingControllerExecuteTrade,
  useTradingControllerGetQuote,
  type MarketResponseDto,
  type PortfolioResponseDto,
  type QuoteResponseDto,
  type TradeResponseDto
} from "@lmsr-market/api-client";
import { vi } from "vitest";

import { App } from "./app";
import { AppProviders } from "./providers";

vi.mock("@lmsr-market/api-client", () => ({
  configureApiClient: vi.fn(),
  getMarketControllerGetMarketQueryKey: vi.fn(() => ["/api/market"]),
  getPortfolioControllerGetPortfolioQueryKey: vi.fn(() => ["/api/portfolio"]),
  QuoteRequestDtoOutcome: {
    YES: "YES",
    NO: "NO"
  },
  useMarketControllerGetMarket: vi.fn(),
  usePortfolioControllerGetPortfolio: vi.fn(),
  useTradingControllerExecuteTrade: vi.fn(),
  useTradingControllerGetQuote: vi.fn()
}));

const mockUseMarket = vi.mocked(useMarketControllerGetMarket);
const mockUsePortfolio = vi.mocked(usePortfolioControllerGetPortfolio);
const mockUseExecuteTrade = vi.mocked(useTradingControllerExecuteTrade);
const mockUseQuote = vi.mocked(useTradingControllerGetQuote);

const market: MarketResponseDto = {
  question: "Will BTC close above $100,000 on 31 Dec 2026?",
  b: 100,
  qYes: 0,
  qNo: 0,
  pYes: 0.625,
  pNo: 0.375,
  status: "OPEN",
  marketVersion: 0
};

const portfolio: PortfolioResponseDto = {
  collateral: 975.5,
  yesShares: 12,
  noShares: 3,
  payoutIfYes: 12,
  payoutIfNo: 3
};

const quote: QuoteResponseDto = {
  cost: 5.124947951362557,
  avgPrice: 0.5124947951362557,
  priceImpact: 2.4989590272511464,
  newPriceYes: 0.52497918747894,
  marketVersion: 0
};

const tradeResponse: TradeResponseDto = {
  quote,
  market: { ...market, marketVersion: 1 },
  portfolio: {
    ...portfolio,
    collateral: portfolio.collateral - quote.cost,
    yesShares: portfolio.yesShares + 10,
    payoutIfYes: portfolio.payoutIfYes + 10
  }
};

const queryResult = <TData,>(
  overrides: Partial<UseQueryResult<TData, unknown>>
): UseQueryResult<TData, unknown> =>
  ({
    data: undefined,
    error: null,
    isError: false,
    isLoading: false,
    refetch: vi.fn(),
    ...overrides
  }) as UseQueryResult<TData, unknown>;

const quoteMutationResult = (
  overrides: Partial<ReturnType<typeof useTradingControllerGetQuote>> = {}
): ReturnType<typeof useTradingControllerGetQuote> =>
  ({
    data: undefined,
    error: null,
    isError: false,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
    ...overrides
  }) as ReturnType<typeof useTradingControllerGetQuote>;

const executeTradeMutationResult = (
  overrides: Partial<ReturnType<typeof useTradingControllerExecuteTrade>> = {}
): ReturnType<typeof useTradingControllerExecuteTrade> =>
  ({
    data: undefined,
    error: null,
    isError: false,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
    ...overrides
  }) as ReturnType<typeof useTradingControllerExecuteTrade>;

const renderApp = (): ReturnType<typeof render> =>
  render(
    <AppProviders>
      <App />
    </AppProviders>
  );

describe("App", () => {
  beforeEach(() => {
    vi.useRealTimers();
    mockUseMarket.mockReturnValue(queryResult({ data: market }));
    mockUsePortfolio.mockReturnValue(queryResult({ data: portfolio }));
    mockUseQuote.mockReturnValue(quoteMutationResult());
    mockUseExecuteTrade.mockReturnValue(executeTradeMutationResult());
  });

  it("renders backend market and portfolio values", () => {
    renderApp();

    expect(screen.getByRole("heading", { name: "LMSR Market" })).toBeInTheDocument();
    expect(screen.getByText(market.question)).toBeInTheDocument();
    expect(screen.getByText("OPEN")).toBeInTheDocument();
    expect(screen.getAllByText("YES 62.50%")).toHaveLength(1);
    expect(screen.getAllByText("NO 37.50%")).toHaveLength(1);
    expect(screen.getByText("975.50 USDC")).toBeInTheDocument();
    expect(screen.getByText("YES holdings")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("NO holdings")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Payout if YES")).toBeInTheDocument();
    expect(screen.getByText("Payout if NO")).toBeInTheDocument();
  });

  it("does not request a quote for invalid shares", async () => {
    const mutate = vi.fn();
    mockUseQuote.mockReturnValue(quoteMutationResult({ mutate }));

    renderApp();

    fireEvent.change(screen.getByLabelText("Shares"), { target: { value: "1.5" } });

    expect(await screen.findByText("Shares must be a whole number.")).toBeInTheDocument();
    await waitFor(
      () => {
        expect(mutate).not.toHaveBeenCalled();
      },
      { timeout: 400 }
    );
  });

  it("renders the generated quote summary", () => {
    mockUseQuote.mockReturnValue(quoteMutationResult({ data: quote }));

    renderApp();

    expect(screen.getByText("Total cost")).toBeInTheDocument();
    expect(screen.getByText("5.12 USDC")).toBeInTheDocument();
    expect(screen.getByText("Average price")).toBeInTheDocument();
    expect(screen.getByText("0.5125 USDC")).toBeInTheDocument();
    expect(screen.getByText("2.50%")).toBeInTheDocument();
    expect(screen.getByText("52.50%")).toBeInTheDocument();
  });

  it("warns and disables confirmation when collateral is insufficient", () => {
    mockUsePortfolio.mockReturnValue(
      queryResult({ data: { ...portfolio, collateral: 1 } })
    );
    mockUseQuote.mockReturnValue(quoteMutationResult({ data: quote }));

    renderApp();

    expect(
      screen.getByText("You do not have enough USDC for this trade.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Review YES trade" })).toBeDisabled();
  });

  it("executes a confirmed trade and shows a success toast", async () => {
    const executeMutate = vi.fn(
      (
        _variables: unknown,
        options?: { readonly onSuccess?: (data: TradeResponseDto) => void }
      ) => {
        options?.onSuccess?.(tradeResponse);
      }
    );
    mockUseQuote.mockReturnValue(quoteMutationResult({ data: quote }));
    mockUseExecuteTrade.mockReturnValue(
      executeTradeMutationResult({ mutate: executeMutate })
    );

    renderApp();

    fireEvent.change(screen.getByLabelText("Shares"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Review YES trade" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Remaining collateral")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Confirm trade" }));

    expect(await screen.findByText("Trade executed")).toBeInTheDocument();
    expect(executeMutate).toHaveBeenCalledWith(
      { data: { outcome: "YES", shares: 10, marketVersion: 0 } },
      expect.any(Object)
    );
  });

  it("closes stale quote confirmation and requires review again", async () => {
    const executeMutate = vi.fn(
      (
        _variables: unknown,
        options?: {
          readonly onError?: (error: {
            readonly response: {
              readonly data: { readonly code: string; readonly message: string };
            };
          }) => void;
        }
      ) => {
        options?.onError?.({
          response: {
            data: {
              code: "QUOTE_STALE",
              message: "Quote is stale."
            }
          }
        });
      }
    );
    mockUseQuote.mockReturnValue(quoteMutationResult({ data: quote }));
    mockUseExecuteTrade.mockReturnValue(
      executeTradeMutationResult({ mutate: executeMutate })
    );

    renderApp();

    fireEvent.change(screen.getByLabelText("Shares"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Review YES trade" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm trade" }));

    expect(await screen.findByText("Quote changed")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(executeMutate).toHaveBeenCalledTimes(1);
  });

  it("renders skeleton states while data loads", () => {
    mockUseMarket.mockReturnValue(queryResult({ isLoading: true }));
    mockUsePortfolio.mockReturnValue(queryResult({ isLoading: true }));

    renderApp();

    expect(screen.getByLabelText("Loading market")).toBeInTheDocument();
    expect(screen.getByLabelText("Loading portfolio")).toBeInTheDocument();
  });

  it("renders retry states when queries fail", () => {
    const refetchMarket = vi.fn();
    const refetchPortfolio = vi.fn();
    mockUseMarket.mockReturnValue(
      queryResult({ isError: true, refetch: refetchMarket })
    );
    mockUsePortfolio.mockReturnValue(
      queryResult({ isError: true, refetch: refetchPortfolio })
    );

    renderApp();

    expect(screen.getByText("Market unavailable")).toBeInTheDocument();
    expect(screen.getByText("Portfolio unavailable")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Retry" })).toHaveLength(2);
  });
});
