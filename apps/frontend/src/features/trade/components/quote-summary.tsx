import type { QuoteResponseDto } from "@lmsr-market/api-client";

import { formatMoney } from "../../../shared/lib/format-money";
import { formatPercentage } from "../../../shared/lib/format-percentage";
import { formatPrice } from "../../../shared/lib/format-price";

type QuoteSummaryProps = {
  readonly quote: QuoteResponseDto;
};

export function QuoteSummary({ quote }: QuoteSummaryProps): JSX.Element {
  return (
    <dl className="quote-summary" aria-label="Quote summary">
      <div>
        <dt>Total cost</dt>
        <dd>{formatMoney(quote.cost)}</dd>
      </div>
      <div>
        <dt>Average price</dt>
        <dd>{formatPrice(quote.avgPrice)} USDC</dd>
      </div>
      <div className="quote-summary__impact">
        <dt>Price impact</dt>
        <dd>{quote.priceImpact.toFixed(2)}%</dd>
      </div>
      <div>
        <dt>Resulting YES probability</dt>
        <dd>{formatPercentage(quote.newPriceYes)}</dd>
      </div>
    </dl>
  );
}
