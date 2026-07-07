import { formatPercentage } from "../../../shared/lib/format-percentage";

type ProbabilityBarProps = {
  readonly pYes: number;
  readonly pNo: number;
};

export function ProbabilityBar({ pYes, pNo }: ProbabilityBarProps): JSX.Element {
  return (
    <div className="probability-bar" aria-label="YES and NO probability bar">
      <div className="probability-bar__track">
        <div className="probability-bar__yes" style={{ width: `${pYes * 100}%` }} />
        <div className="probability-bar__no" style={{ width: `${pNo * 100}%` }} />
      </div>
      <div className="probability-bar__labels">
        <span>YES {formatPercentage(pYes)}</span>
        <span>NO {formatPercentage(pNo)}</span>
      </div>
    </div>
  );
}
