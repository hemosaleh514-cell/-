interface Props {
  englishTitle: string;
  arabicTitle: string;
}

export function CardSectionHeader({ englishTitle, arabicTitle }: Props) {
  return (
    <div className="card-renderer-section-header">
      <h3 className="section-title-en">{englishTitle}</h3>
      <h3 className="section-title-ar">{arabicTitle}</h3>
    </div>
  );
}
