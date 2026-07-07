import { useMarketControllerGetMarket } from "@lmsr-market/api-client";

import { ErrorCard } from "../../../shared/components/error-card";
import { LoadingCard } from "../../../shared/components/loading-card";
import { formatPercentage } from "../../../shared/lib/format-percentage";
import { ProbabilityBar } from "./probability-bar";

export function MarketPanel(): JSX.Element {
  const marketQuery = useMarketControllerGetMarket();

  if (marketQuery.isLoading) {
    return <LoadingCard title="Loading market" />;
  }

  if (marketQuery.isError || !marketQuery.data) {
    return (
      <ErrorCard
        title="Market unavailable"
        message="The current market could not be loaded."
        onRetry={() => {
          void marketQuery.refetch();
        }}
      />
    );
  }

  const market = marketQuery.data;

  return (
    <section className="panel market-panel" aria-labelledby="market-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Current Market</p>
          <h2 id="market-heading">{market.question}</h2>
        </div>
        <span className="status-badge">{market.status}</span>
      </div>

      <div className="probability-summary">
        <div>
          <span>YES</span>
          <strong>{formatPercentage(market.pYes)}</strong>
        </div>
        <div>
          <span>NO</span>
          <strong>{formatPercentage(market.pNo)}</strong>
        </div>
      </div>

      <ProbabilityBar pYes={market.pYes} pNo={market.pNo} />
    </section>
  );
}
