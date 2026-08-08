import { CardResponse, CardType } from "../../types";
import { OperationCardContent } from "./OperationCardContent";
import { DriverCardContent } from "./DriverCardContent";
import "./card-renderer.css";

interface Props {
  card: CardResponse;
}

export function CardRenderer({ card }: Props) {
  switch (card.type) {
    case CardType.OPERATION:
      return <OperationCardContent card={card} />;
    case CardType.DRIVER:
      return <DriverCardContent card={card} />;
  }
}
