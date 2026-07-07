import type { QuoteResponseDto } from "@lmsr-market/api-client";

import { formatMoney } from "../../../shared/lib/format-money";
import { formatPercentage } from "../../../shared/lib/format-percentage";
import { formatPrice } from "../../../shared/lib/format-price";

type TradeConfirmationDialogProps = {
  readonly currentYesProbability: number;
  readonly isExecuting: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
  readonly outcome: "YES" | "NO";
  readonly quote: QuoteResponseDto;
  readonly remainingCollateral: number;
  readonly shares: number;
};

export function TradeConfirmationDialog({
  currentYesProbability,
  isExecuting,
  onCancel,
  onConfirm,
  outcome,
  quote,
  remainingCollateral,
  shares
}: TradeConfirmationDialogProps): JSX.Element {
  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        aria-labelledby="trade-confirmation-heading"
        aria-modal="true"
        className="dialog"
        role="dialog"
      >
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Confirm Trade</p>
            <h2 id="trade-confirmation-heading">Review {outcome} purchase</h2>
          </div>
        </div>

        <dl className="confirmation-list">
          <div>
            <dt>Outcome</dt>
            <dd>{outcome}</dd>
          </div>
          <div>
            <dt>Shares</dt>
            <dd>{shares.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt>Total cost</dt>
            <dd>{formatMoney(quote.cost)}</dd>
          </div>
          <div>
            <dt>Average price</dt>
            <dd>{formatPrice(quote.avgPrice)} USDC</dd>
          </div>
          <div>
            <dt>Price impact</dt>
            <dd>{quote.priceImpact.toFixed(2)}%</dd>
          </div>
          <div>
            <dt>Current YES probability</dt>
            <dd>{formatPercentage(currentYesProbability)}</dd>
          </div>
          <div>
            <dt>Resulting YES probability</dt>
            <dd>{formatPercentage(quote.newPriceYes)}</dd>
          </div>
          <div>
            <dt>Remaining collateral</dt>
            <dd>{formatMoney(remainingCollateral)}</dd>
          </div>
        </dl>

        <div className="dialog-actions">
          <button
            className="button button--secondary"
            disabled={isExecuting}
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="button button--primary"
            disabled={isExecuting}
            type="button"
            onClick={onConfirm}
          >
            {isExecuting ? "Executing..." : "Confirm trade"}
          </button>
        </div>
      </section>
    </div>
  );
}
