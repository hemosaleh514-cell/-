import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cardsApi } from "../../api/cards.api";
import { OperationCardForm } from "../../components/cards/OperationCardForm";
import { DriverCardForm } from "../../components/cards/DriverCardForm";
import { PageSpinner } from "../../components/ui/Spinner";
import { Button } from "../../components/ui/Button";
import { formatDate } from "../../utils/formatDate";
import { CardType, CARD_TYPE_LABELS, OperationCardFormData, DriverCardFormData } from "../../types";

export function CardEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["card", id],
    queryFn: () => cardsApi.getById(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (formData: any) => cardsApi.update(id!, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["card", id] });
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      navigate(`/cards/${id}`);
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

  const renderForm = () => {
    switch (card.type) {
      case CardType.OPERATION: {
        const operationCard = card as any;
        const opDefaults: OperationCardFormData = {
          type: CardType.OPERATION,
          organizationId: operationCard.organizationId ?? "",
          organizationName: operationCard.organizationName ?? "",
          organizationNameEn: operationCard.organizationNameEn ?? "",
          cardNumber: operationCard.cardNumber ?? "",
          cardIssueDate: formatDate(operationCard.cardIssueDate),
          cardExpiryDate: formatDate(operationCard.cardExpiryDate),
          vehicleMaker: operationCard.vehicleMaker ?? "",
          vehicleMakerEn: operationCard.vehicleMakerEn ?? "",
          vehicleModel: operationCard.vehicleModel ?? "",
          vehicleModelEn: operationCard.vehicleModelEn ?? "",
          plateNumber: operationCard.plateNumber ?? "",
          vehicleColor: operationCard.vehicleColor ?? "",
          vehicleColorEn: operationCard.vehicleColorEn ?? "",
          vehicleModelYear: operationCard.vehicleModelYear ?? "" as unknown as number,
          licenseNumber: operationCard.licenseNumber ?? "",
          licenseCity: operationCard.licenseCity ?? "",
          licenseCityEn: operationCard.licenseCityEn ?? "",
          licenseIssueDate: formatDate(operationCard.licenseIssueDate),
          licenseExpiryDate: formatDate(operationCard.licenseExpiryDate),
          publicAccess: operationCard.publicAccess ?? false,
          calendarType: operationCard.calendarType ?? "GREGORIAN",
        };
        return (
          <OperationCardForm
            defaultValues={opDefaults}
            onSubmit={async (formData) => updateMutation.mutate(formData)}
            isSubmitting={updateMutation.isPending}
            onCancel={() => navigate(`/cards/${id}`)}
            submitLabel="حفظ التعديلات"
            showInstantSave={true}
          />
        );
      }
      case CardType.DRIVER: {
        const driverCard = card as any;
        const drDefaults: DriverCardFormData = {
          type: CardType.DRIVER,
          driverCardNumber: driverCard.driverCardNumber ?? "",
          driverName: driverCard.driverName ?? "",
          driverNameEn: driverCard.driverNameEn ?? "",
          driverIdentifier: driverCard.driverIdentifier ?? "",
          driverCardIssueDate: formatDate(driverCard.driverCardIssueDate),
          driverCardExpiryDate: formatDate(driverCard.driverCardExpiryDate),
          driverCardDuration: driverCard.driverCardDuration ?? "",
          driverNationality: driverCard.driverNationality ?? "",
          driverDateOfBirth: driverCard.driverDateOfBirth ?? "",
          driverBloodType: driverCard.driverBloodType ?? "",
          driverGender: driverCard.driverGender ?? "",
          driverHeight: driverCard.driverHeight ?? "",
          driverWeight: driverCard.driverWeight ?? "",
          driverEyeColor: driverCard.driverEyeColor ?? "",
          driverPhone: driverCard.driverPhone ?? "",
          ownerIdentifier: driverCard.ownerIdentifier ?? "",
          ownerName: driverCard.ownerName ?? "",
          ownerNameEn: driverCard.ownerNameEn ?? "",
          publicAccess: driverCard.publicAccess ?? false,
          calendarType: driverCard.calendarType ?? "GREGORIAN",
        };
        return (
          <DriverCardForm
            defaultValues={drDefaults}
            onSubmit={async (formData) => updateMutation.mutate(formData)}
            isSubmitting={updateMutation.isPending}
            onCancel={() => navigate(`/cards/${id}`)}
            submitLabel="حفظ التعديلات"
            showInstantSave={true}
          />
        );
      }
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">
        تعديل {CARD_TYPE_LABELS[card.type]}
      </h1>
      {renderForm()}
    </div>
  );
}
