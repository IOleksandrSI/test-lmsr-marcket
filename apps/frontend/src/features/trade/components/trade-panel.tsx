import { zodResolver } from "@hookform/resolvers/zod";
import {
  getMarketControllerGetMarketQueryKey,
  getPortfolioControllerGetPortfolioQueryKey,
  QuoteRequestDtoOutcome,
  useMarketControllerGetMarket,
  usePortfolioControllerGetPortfolio,
  useTradingControllerExecuteTrade,
  useTradingControllerGetQuote,
  type QuoteRequestDto,
  type TradeRequestDto
} from "@lmsr-market/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { useToast } from "../../../app/toast-provider";
import { getApiErrorCode, getApiErrorMessage } from "../model/trade-error-messages";
import {
  parseTradeFormValues,
  tradeFormSchema,
  type TradeFormInput
} from "../model/trade-form.schema";
import { QuoteSummary } from "./quote-summary";
import { TradeConfirmationDialog } from "./trade-confirmation-dialog";

const DEBOUNCE_MS = 300;

export function TradePanel(): JSX.Element {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const marketQuery = useMarketControllerGetMarket();
  const portfolioQuery = usePortfolioControllerGetPortfolio();
  const quoteMutation = useTradingControllerGetQuote({
    mutation: {
      retry: false
    }
  });
  const executeTradeMutation = useTradingControllerExecuteTrade({
    mutation: {
      retry: false
    }
  });

  const {
    control,
    formState: { errors },
    register,
    reset: resetForm,
    setValue
  } = useForm<TradeFormInput>({
    defaultValues: {
      outcome: QuoteRequestDtoOutcome.YES,
      shares: ""
    },
    mode: "onChange",
    resolver: zodResolver(tradeFormSchema)
  });

  const outcome = useWatch({ control, name: "outcome" });
  const shares = useWatch({ control, name: "shares" });
  const parsedValues = useMemo(
    () => parseTradeFormValues({ outcome, shares }),
    [outcome, shares]
  );
  const {
    data: quote,
    error,
    isError,
    isPending,
    mutate: requestQuote,
    reset: resetQuote
  } = quoteMutation;

  useEffect(() => {
    resetQuote();
    setIsDialogOpen(false);

    if (!parsedValues) {
      return undefined;
    }

    const request: QuoteRequestDto = {
      outcome: parsedValues.outcome,
      shares: parsedValues.shares
    };

    const timeoutId = window.setTimeout(() => {
      requestQuote({ data: request });
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [parsedValues, requestQuote, resetQuote]);

  const hasInsufficientCollateral =
    Boolean(quote && portfolioQuery.data && quote.cost > portfolioQuery.data.collateral);
  const canConfirm = Boolean(
    quote && parsedValues && !hasInsufficientCollateral && !isPending
  );
  const quoteErrorMessage = getApiErrorMessage(
    error,
    "Unable to calculate a quote for this trade."
  );
  const remainingCollateral =
    quote && portfolioQuery.data ? portfolioQuery.data.collateral - quote.cost : null;

  const refreshMarketAndPortfolio = async (): Promise<void> => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getMarketControllerGetMarketQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getPortfolioControllerGetPortfolioQueryKey() })
    ]);
  };

  const refreshQuote = (): void => {
    if (!parsedValues) {
      return;
    }

    requestQuote({
      data: {
        outcome: parsedValues.outcome,
        shares: parsedValues.shares
      }
    });
  };

  const executeTrade = (): void => {
    if (!quote || !parsedValues) {
      return;
    }

    const request: TradeRequestDto = {
      outcome: parsedValues.outcome,
      shares: parsedValues.shares,
      marketVersion: quote.marketVersion
    };

    executeTradeMutation.mutate(
      { data: request },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          resetForm({ outcome: QuoteRequestDtoOutcome.YES, shares: "" });
          resetQuote();
          void refreshMarketAndPortfolio();
          showToast({
            title: "Trade executed",
            description: "Market and portfolio balances have been refreshed.",
            variant: "success"
          });
        },
        onError: (tradeError) => {
          if (getApiErrorCode(tradeError) === "QUOTE_STALE") {
            setIsDialogOpen(false);
            void refreshMarketAndPortfolio();
            refreshQuote();
            showToast({
              title: "Quote changed",
              description: "Review the refreshed quote before confirming again.",
              variant: "info"
            });
            return;
          }

          showToast({
            title: "Trade failed",
            description: getApiErrorMessage(tradeError, "Unable to execute this trade."),
            variant: "error"
          });
        }
      }
    );
  };

  return (
    <section className="panel trade-panel" aria-labelledby="trade-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Trade</p>
          <h2 id="trade-heading">Buy shares</h2>
        </div>
      </div>

      <form className="trade-form">
        <fieldset className="outcome-tabs" aria-label="Outcome">
          {([QuoteRequestDtoOutcome.YES, QuoteRequestDtoOutcome.NO] as const).map((option) => (
            <button
              aria-pressed={outcome === option}
              className="outcome-tab"
              key={option}
              type="button"
              onClick={() => {
                setValue("outcome", option, { shouldDirty: true, shouldValidate: true });
              }}
            >
              {option}
            </button>
          ))}
        </fieldset>

        <label className="field">
          <span>Shares</span>
          <input
            inputMode="numeric"
            placeholder="Enter number of shares"
            {...register("shares")}
          />
        </label>
        <p className="field-help">Enter a whole number between 1 and 1000.</p>
        {errors.shares ? <p className="field-error">{errors.shares.message}</p> : null}
      </form>

      <div className="quote-area">
        {isPending ? (
          <div className="quote-loading" aria-live="polite">
            Calculating quote...
          </div>
        ) : null}

        {isError ? (
          <p className="field-error" role="alert">
            {quoteErrorMessage}
          </p>
        ) : null}

        {quote ? <QuoteSummary quote={quote} /> : null}

        {hasInsufficientCollateral ? (
          <p className="collateral-warning" role="alert">
            You do not have enough USDC for this trade.
          </p>
        ) : null}
      </div>

      <button
        className="button button--primary"
        disabled={!canConfirm}
        type="button"
        onClick={() => {
          executeTradeMutation.reset();
          setIsDialogOpen(true);
        }}
      >
        Review {outcome} trade
      </button>

      {isDialogOpen && quote && parsedValues && remainingCollateral !== null ? (
        <TradeConfirmationDialog
          currentYesProbability={marketQuery.data?.pYes ?? quote.newPriceYes}
          isExecuting={executeTradeMutation.isPending}
          outcome={parsedValues.outcome}
          quote={quote}
          remainingCollateral={remainingCollateral}
          shares={parsedValues.shares}
          onCancel={() => {
            setIsDialogOpen(false);
          }}
          onConfirm={executeTrade}
        />
      ) : null}
    </section>
  );
}
