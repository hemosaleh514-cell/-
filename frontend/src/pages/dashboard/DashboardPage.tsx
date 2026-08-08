import { useQuery } from "@tanstack/react-query";
import { cardsApi } from "../../api/cards.api";
import { PageSpinner } from "../../components/ui/Spinner";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { CardType, CardResponse, CARD_TYPE_LABELS } from "../../types";

function getCardDisplayInfo(card: CardResponse): { primary: string; secondary: string } {
  switch (card.type) {
    case CardType.OPERATION:
      return { primary: card.organizationName, secondary: `${card.cardNumber} - ${card.vehicleMaker}` };
    case CardType.DRIVER:
      return { primary: card.driverName, secondary: `${card.driverCardNumber} - ${card.driverIdentifier}` };
  }
}

export function DashboardPage() {
  const { data: allCards, isLoading } = useQuery({
    queryKey: ["cards", "dashboard"],
    queryFn: () => cardsApi.list({ limit: 100 }),
  });

  const { data: publicCards } = useQuery({
    queryKey: ["cards", "dashboard", "public"],
    queryFn: () => cardsApi.list({ limit: 100, publicAccess: "true" }),
  });

  const { data: privateCards } = useQuery({
    queryKey: ["cards", "dashboard", "private"],
    queryFn: () => cardsApi.list({ limit: 100, publicAccess: "false" }),
  });

  if (isLoading) return <PageSpinner />;

  const total = allCards?.data.data.pagination.total || 0;
  const publicCount = publicCards?.data.data.pagination.total || 0;
  const privateCount = privateCards?.data.data.pagination.total || 0;
  const recentCards = allCards?.data.data.cards.slice(0, 5) || [];

  const stats = [
    { label: "إجمالي البطاقات", value: total, color: "bg-blue-500" },
    { label: "البطاقات المتاحة", value: publicCount, color: "bg-green-500" },
    { label: "البطاقات غير المتاحة", value: privateCount, color: "bg-red-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">لوحة التحكم</h1>
        <Link to="/cards/new">
          <Button size="sm">إضافة كرت</Button>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className={`w-2 h-2 rounded-full ${stat.color} mb-2`} />
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-sm font-bold text-gray-900 mb-3">آخر البطاقات</h2>
        {recentCards.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">لا توجد بطاقات بعد</p>
        ) : (
          <div className="space-y-2">
            {recentCards.map((card) => {
              const info = getCardDisplayInfo(card);
              return (
                <Link
                  key={card.id}
                  to={`/cards/${card.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900 truncate">{info.primary}</p>
                  <p className="text-xs text-gray-500 mt-0.5" dir="ltr">
                    <span className="inline-block text-xs px-1.5 py-0.5 rounded bg-maroon/10 text-maroon ml-1">
                      {CARD_TYPE_LABELS[card.type]}
                    </span>
                    {info.secondary}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
