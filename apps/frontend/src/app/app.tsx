import { MarketPanel } from "../features/market/components/market-panel";
import { PortfolioPanel } from "../features/portfolio/components/portfolio-panel";
import { TradePanel } from "../features/trade/components/trade-panel";
import { PageShell } from "../shared/components/page-shell";

export function App(): JSX.Element {
  return (
    <PageShell>
      <MarketPanel />
      <div className="dashboard-grid">
        <TradePanel />
        <PortfolioPanel />
      </div>
    </PageShell>
  );
}
