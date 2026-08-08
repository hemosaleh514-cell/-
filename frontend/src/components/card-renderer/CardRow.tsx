interface Props {
  englishLabel: string;
  englishValue: string;
  arabicValue: string;
  arabicLabel: string;
  isLtr?: boolean;
}

export function CardRow({ englishLabel, englishValue, arabicValue, arabicLabel, isLtr = false }: Props) {
  const valueClass = isLtr ? "ltr-value" : "";
  return (
    <div className="card-renderer-row">
      <span className="en-label">{englishLabel}</span>
      <span className={`en-value ${valueClass}`}>{englishValue}</span>
      <span className={`ar-value ${valueClass}`}>{arabicValue}</span>
      <span className="ar-label">{arabicLabel}</span>
    </div>
  );
}
