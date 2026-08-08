import { CardResponse } from "../../types";
import { CardRenderer } from "../card-renderer/CardRenderer";

interface CardPreviewProps {
  card: CardResponse;
  scale?: number;
}

export function CardPreview({ card, scale = 1 }: CardPreviewProps) {
  return (
    <div
      style={{ transform: scale !== 1 ? `scale(${scale})` : undefined, transformOrigin: "top center" }}
    >
      <CardRenderer card={card} />
    </div>
  );
}
