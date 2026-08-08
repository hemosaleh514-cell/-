import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cardsApi } from "../../api/cards.api";
import { CardTypeSelector } from "../../components/cards/CardTypeSelector";
import { OperationCardForm } from "../../components/cards/OperationCardForm";
import { DriverCardForm } from "../../components/cards/DriverCardForm";
import { CardRenderer } from "../../components/card-renderer/CardRenderer";
import { Button } from "../../components/ui/Button";
import { Toggle } from "../../components/ui/Toggle";
import { CardStatusBadge } from "../../components/cards/CardStatusBadge";
import { getPublicUrl } from "../../utils/format";
import {
  CardType,
  CardFormData,
  OperationCardFormData,
  DriverCardFormData,
  CardResponse,
} from "../../types";

export function CardCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [cardType, setCardType] = useState<CardType | null>(null);
  const [formData, setFormData] = useState<CardFormData | null>(null);
  const [createdCard, setCreatedCard] = useState<CardResponse | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewPublicAccess, setPreviewPublicAccess] = useState(false);

  const createMutation = useMutation({
    mutationFn: (data: CardFormData) => cardsApi.create(data),
    onSuccess: (res) => {
      setCreatedCard(res.data.data);
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });

  const handleTypeSelect = (type: CardType) => {
    setCardType(type);
  };

  const handleFormSubmit = async (data: CardFormData) => {
    setFormData(data);
    setPreviewPublicAccess(data.publicAccess ?? false);
    setShowPreview(true);
  };

  const handleConfirmCreate = async () => {
    if (!formData) return;
    await createMutation.mutateAsync({ ...formData, publicAccess: previewPublicAccess });
  };

  const handleCopyUrl = async () => {
    if (!createdCard) return;
    const url = getPublicUrl(createdCard.publicId);
    try { await navigator.clipboard.writeText(url); } catch { /* fallback */ }
  };

  const handleBack = () => {
    if (showPreview) { setShowPreview(false); return; }
    if (cardType) { setCardType(null); return; }
    navigate("/cards");
  };

  if (createdCard) {
    return (
      <div className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-800 font-bold text-lg">تم إنشاء البطاقة بنجاح ✓</p>
        </div>
        <CardRenderer card={createdCard} />
        <div className="flex items-center gap-2">
          <CardStatusBadge publicAccess={createdCard.publicAccess} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => navigate(`/cards/${createdCard.id}`)}>عرض البطاقة</Button>
          <Button variant="secondary" onClick={() => window.open(`/api/cards/${createdCard.id}/pdf`, "_blank")}>
            تحميل PDF
          </Button>
          <Button variant="secondary" onClick={handleCopyUrl}>نسخ الرابط</Button>
          <Button variant="ghost" onClick={() => navigate("/cards")}>العودة للبطاقات</Button>
        </div>
      </div>
    );
  }

  if (showPreview && formData) {
    const basePreview = {
      ...formData,
      id: "preview",
      publicId: "preview",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    let fakeCard: CardResponse;
    switch (formData.type) {
      case CardType.OPERATION: {
        const d = formData as OperationCardFormData;
        fakeCard = {
          ...basePreview,
          type: CardType.OPERATION,
          organizationId: d.organizationId,
          organizationName: d.organizationName,
          organizationNameEn: d.organizationNameEn ?? "",
          cardNumber: d.cardNumber,
          cardIssueDate: d.cardIssueDate,
          cardExpiryDate: d.cardExpiryDate,
          vehicleMaker: d.vehicleMaker,
          vehicleMakerEn: d.vehicleMakerEn ?? "",
          vehicleModel: d.vehicleModel,
          vehicleModelEn: d.vehicleModelEn ?? "",
          plateNumber: d.plateNumber,
          vehicleColor: d.vehicleColor,
          vehicleColorEn: d.vehicleColorEn ?? "",
          vehicleModelYear: d.vehicleModelYear,
          licenseNumber: d.licenseNumber ?? "",
          licenseCity: d.licenseCity ?? "",
          licenseCityEn: d.licenseCityEn ?? "",
          licenseIssueDate: d.licenseIssueDate ?? d.cardIssueDate,
          licenseExpiryDate: d.licenseExpiryDate ?? d.cardExpiryDate,
          publicAccess: previewPublicAccess,
          calendarType: d.calendarType ?? "GREGORIAN",
        };
        break;
      }
      case CardType.DRIVER: {
        const d = formData as DriverCardFormData;
        fakeCard = {
          ...basePreview,
          type: CardType.DRIVER,
          driverCardNumber: d.driverCardNumber,
          driverName: d.driverName,
          driverNameEn: d.driverNameEn ?? "",
          driverIdentifier: d.driverIdentifier,
          driverNationality: d.driverNationality ?? "",
          driverDateOfBirth: d.driverDateOfBirth ?? "",
          driverBloodType: d.driverBloodType ?? "",
          driverGender: d.driverGender ?? "",
          driverHeight: d.driverHeight ?? "",
          driverWeight: d.driverWeight ?? "",
          driverEyeColor: d.driverEyeColor ?? "",
          driverPhone: d.driverPhone ?? "",
          driverCardIssueDate: d.driverCardIssueDate,
          driverCardExpiryDate: d.driverCardExpiryDate,
          driverCardDuration: d.driverCardDuration,
          ownerIdentifier: d.ownerIdentifier,
          ownerName: d.ownerName,
          ownerNameEn: d.ownerNameEn ?? "",
          publicAccess: previewPublicAccess,
          calendarType: d.calendarType ?? "GREGORIAN",
        };
        break;
      }
    }

    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-gray-900">مراجعة البطاقة</h1>
        <CardRenderer card={fakeCard} />
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
          <span className="text-sm font-medium text-gray-700">الوصول العام (الرابط العام)</span>
          <Toggle enabled={previewPublicAccess} onChange={setPreviewPublicAccess} />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleBack}>تعديل البيانات</Button>
          <Button variant="primary" loading={createMutation.isPending} onClick={handleConfirmCreate}>
            تأكيد الإنشاء
          </Button>
        </div>
      </div>
    );
  }

  if (cardType) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={handleBack}>→ رجوع</Button>
          <h1 className="text-xl font-bold text-gray-900">
            إضافة {cardType === CardType.OPERATION ? "كرت تشغيل" : "بطاقة سائق"}
          </h1>
        </div>
        {cardType === CardType.OPERATION && (
          <OperationCardForm
            defaultValues={formData as OperationCardFormData | undefined}
            initialStep={formData ? 4 : 0}
            onSubmit={async (data) => handleFormSubmit(data)}
            isSubmitting={false}
          />
        )}
        {cardType === CardType.DRIVER && (
          <DriverCardForm
            defaultValues={formData as DriverCardFormData | undefined}
            initialStep={formData ? 3 : 0}
            onSubmit={async (data) => handleFormSubmit(data)}
            isSubmitting={false}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">إضافة كرت جديدة</h1>
      <CardTypeSelector selected={cardType} onSelect={handleTypeSelect} />
    </div>
  );
}
