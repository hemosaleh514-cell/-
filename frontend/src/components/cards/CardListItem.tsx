import { useNavigate } from "react-router-dom";
import { CardResponse, CardType, CARD_TYPE_LABELS } from "../../types";
import { CardStatusBadge } from "./CardStatusBadge";
import { Button } from "../ui/Button";

interface CardListItemProps {
  card: CardResponse;
  onDelete: (id: string) => void;
}

function getDisplayInfo(card: CardResponse): { primary: string; secondary: string; cardNumber: string } {
  switch (card.type) {
    case CardType.OPERATION:
      return { primary: card.organizationName, secondary: card.organizationId, cardNumber: card.cardNumber };
    case CardType.DRIVER:
      return { primary: card.driverName, secondary: card.driverIdentifier, cardNumber: card.driverCardNumber };
  }
}

export function CardListItem({ card, onDelete }: CardListItemProps) {
  const navigate = useNavigate();
  const info = getDisplayInfo(card);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-maroon/10 text-maroon">
              {CARD_TYPE_LABELS[card.type]}
            </span>
          </div>
          <p className="text-sm font-medium text-gray-900 truncate">{info.primary}</p>
          <p className="text-xs text-gray-500 mt-0.5" dir="ltr">{info.secondary}</p>
        </div>
        <CardStatusBadge publicAccess={card.publicAccess} />
      </div>

      <div className="text-xs text-gray-500 space-y-1">
        <p><span className="font-medium text-gray-700">رقم البطاقة:</span> <span dir="ltr">{info.cardNumber}</span></p>
        <p><span className="font-medium text-gray-700">تاريخ الإنشاء:</span> <span dir="ltr">{new Date(card.createdAt).toLocaleDateString("en-CA")}</span></p>
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
        <Button size="sm" variant="ghost" onClick={() => navigate(`/cards/${card.id}`)}>
          عرض
        </Button>
        <Button size="sm" variant="ghost" onClick={() => navigate(`/cards/${card.id}/edit`)}>
          تعديل
        </Button>
        <Button size="sm" variant="ghost" onClick={() => window.open(`/api/cards/${card.id}/pdf`, "_blank")}>
          PDF
        </Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(card.id)}>
          حذف
        </Button>
      </div>
    </div>
  );
}
