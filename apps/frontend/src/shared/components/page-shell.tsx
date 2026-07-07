import { type ReactNode } from "react";

type PageShellProps = {
  readonly children: ReactNode;
};

export function PageShell({ children }: PageShellProps): JSX.Element {
  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Mini Prediction Market</p>
          <h1>LMSR Market</h1>
        </div>
        <p>Powered by a Logarithmic Market Scoring Rule</p>
      </header>
      <div className="page-content">{children}</div>
    </main>
  );
}
