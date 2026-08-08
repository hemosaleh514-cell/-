import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cardsApi } from "../../api/cards.api";
import { CardRenderer } from "../../components/card-renderer/CardRenderer";
import { CardActions } from "../../components/cards/CardActions";
import { CardStatusBadge } from "../../components/cards/CardStatusBadge";
import { CardType, CARD_TYPE_LABELS } from "../../types";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { PageSpinner } from "../../components/ui/Spinner";

export function CardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["card", id],
    queryFn: () => cardsApi.getById(id!),
    enabled: !!id,
  });

  const toggleMutation = useMutation({
    mutationFn: (publicAccess: boolean) => cardsApi.updatePublicAccess(id!, publicAccess),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["card", id] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => cardsApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      navigate("/cards");
    },
  });

  if (isLoading) return <PageSpinner />;

  if (error || !data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">البطاقة غير موجودة</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate("/cards")}>العودة للبطاقات</Button>
      </div>
    );
  }

  const card = data.data.data;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">تفاصيل البطاقة</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            <span className="inline-block text-xs font-medium px-2 py-0.5 rounded bg-maroon/10 text-maroon ml-2">
              {CARD_TYPE_LABELS[card.type]}
            </span>
            {card.type === CardType.OPERATION ? card.cardNumber : card.driverCardNumber}
          </p>
        </div>
        <CardStatusBadge publicAccess={card.publicAccess} />
      </div>

      <CardRenderer card={card} />

      <CardActions
        cardId={card.id}
        publicId={card.publicId}
        publicAccess={card.publicAccess}
        cardType={card.type}
        onToggleAccess={(enabled) => toggleMutation.mutate(enabled)}
        onDelete={() => setShowDeleteModal(true)}
        onEdit={() => navigate(`/cards/${card.id}/edit`)}
        isToggling={toggleMutation.isPending}
      />

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="تأكيد الحذف">
        <p className="text-sm text-gray-600 mb-4">
          هل أنت متأكد من حذف هذه البطاقة؟<br />سيتم حذف البطاقة نهائياً ولا يمكن استعادتها.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>إلغاء</Button>
          <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate()}>حذف</Button>
        </div>
      </Modal>
    </div>
  );
}
