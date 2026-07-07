import { usePortfolioControllerGetPortfolio } from "@lmsr-market/api-client";

import { ErrorCard } from "../../../shared/components/error-card";
import { LoadingCard } from "../../../shared/components/loading-card";
import { formatMoney } from "../../../shared/lib/format-money";

export function PortfolioPanel(): JSX.Element {
  const portfolioQuery = usePortfolioControllerGetPortfolio();

  if (portfolioQuery.isLoading) {
    return <LoadingCard title="Loading portfolio" />;
  }

  if (portfolioQuery.isError || !portfolioQuery.data) {
    return (
      <ErrorCard
        title="Portfolio unavailable"
        message="The demo portfolio could not be loaded."
        onRetry={() => {
          void portfolioQuery.refetch();
        }}
      />
    );
  }

  const portfolio = portfolioQuery.data;

  return (
    <section className="panel portfolio-panel" aria-labelledby="portfolio-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Demo Portfolio</p>
          <h2 id="portfolio-heading">Holdings and payouts</h2>
        </div>
      </div>

      <dl className="metric-list">
        <div>
          <dt>Collateral</dt>
          <dd>{formatMoney(portfolio.collateral)}</dd>
        </div>
        <div>
          <dt>YES holdings</dt>
          <dd>{portfolio.yesShares.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>NO holdings</dt>
          <dd>{portfolio.noShares.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>Payout if YES</dt>
          <dd>{formatMoney(portfolio.payoutIfYes)}</dd>
        </div>
        <div>
          <dt>Payout if NO</dt>
          <dd>{formatMoney(portfolio.payoutIfNo)}</dd>
        </div>
      </dl>
    </section>
  );
}
