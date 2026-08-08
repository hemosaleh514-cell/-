import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { cardsApi } from "../../api/cards.api";
import { CardListItem } from "../../components/cards/CardListItem";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { PageSpinner } from "../../components/ui/Spinner";
import { Select } from "../../components/ui/Select";
import { CardType, CARD_TYPE_LABELS } from "../../types";

export function CardsListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [publicFilter, setPublicFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["cards", page, search, publicFilter, typeFilter],
    queryFn: () =>
      cardsApi.list({
        page,
        limit: 10,
        search: search || undefined,
        publicAccess: publicFilter || undefined,
        type: typeFilter || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => cardsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      setDeleteTarget(null);
    },
  });

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget);
  };

  if (isLoading) return <PageSpinner />;

  const cards = data?.data.data.cards || [];
  const pagination = data?.data.data.pagination;

  const typeOptions = [
    { value: "", label: "جميع الأنواع" },
    ...Object.values(CardType).map((type) => ({ value: type, label: CARD_TYPE_LABELS[type] })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">البطاقات</h1>
        <Button size="sm" onClick={() => navigate("/cards/new")}>
          إضافة كرت
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="بحث... (اسم، رقم البطاقة، رقم اللوحة)"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button variant="secondary" onClick={handleSearch}>
          بحث
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <Select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            options={typeOptions}
          />
        </div>
        <div className="flex-1">
          <Select
            value={publicFilter}
            onChange={(e) => { setPublicFilter(e.target.value); setPage(1); }}
            options={[
              { value: "", label: "الكل" },
              { value: "true", label: "متاحة للعامة" },
              { value: "false", label: "غير متاحة للعامة" },
            ]}
          />
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <p className="text-gray-500">لا توجد بطاقات</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map((card) => (
            <CardListItem key={card.id} card={card} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            السابق
          </Button>
          <span className="text-sm text-gray-500">{pagination.page} / {pagination.totalPages}</span>
          <Button variant="ghost" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
            التالي
          </Button>
        </div>
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="تأكيد الحذف">
        <p className="text-sm text-gray-600 mb-4">
          هل أنت متأكد من حذف هذه البطاقة؟<br />سيتم حذف البطاقة نهائياً ولا يمكن استعادتها.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>إلغاء</Button>
          <Button variant="danger" loading={deleteMutation.isPending} onClick={handleDelete}>حذف</Button>
        </div>
      </Modal>
    </div>
  );
}
