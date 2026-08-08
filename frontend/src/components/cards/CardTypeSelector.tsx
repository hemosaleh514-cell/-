import { CardType, CARD_TYPE_LABELS } from "../../types";

interface CardTypeSelectorProps {
  selected: CardType | null;
  onSelect: (type: CardType) => void;
}

const typeDescriptions: Record<CardType, string> = {
  [CardType.OPERATION]: "للمنشآت التجارية المرخصة لنقل البضائع",
  [CardType.DRIVER]: "للسائقين العاملين في نقل البضائع",
};

export function CardTypeSelector({ selected, onSelect }: CardTypeSelectorProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900">اختر نوع البطاقة</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.values(CardType).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onSelect(type)}
            className={`text-right p-4 rounded-lg border-2 transition-all ${
              selected === type
                ? "border-maroon bg-maroon/5 shadow-md"
                : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <h3 className={`font-bold text-lg ${selected === type ? "text-maroon" : "text-gray-900"}`}>
              {CARD_TYPE_LABELS[type]}
            </h3>
            <p className="text-sm text-gray-500 mt-1">{typeDescriptions[type]}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
