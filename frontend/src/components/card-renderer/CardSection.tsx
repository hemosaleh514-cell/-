import { ReactNode } from "react";
import { CardSectionHeader } from "./CardSectionHeader";

interface Props {
  englishTitle: string;
  arabicTitle: string;
  children: ReactNode;
}

export function CardSection({ englishTitle, arabicTitle, children }: Props) {
  return (
    <div className="card-renderer-section">
      <CardSectionHeader englishTitle={englishTitle} arabicTitle={arabicTitle} />
      <div className="card-renderer-section-body">
        <div className="card-renderer-grid">
          {children}
        </div>
      </div>
    </div>
  );
}
