import { DriverCardResponse } from "../../types";
import { formatDate } from "../../utils/formatDate";

interface Props {
  card: DriverCardResponse;
}

function Field({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="pub-field">
      <span className="pub-field-label">{label}</span>
      <span className="pub-field-value">{value}</span>
    </div>
  );
}

export function DriverCardContent({ card }: Props) {
  const isHijri = card.calendarType === "HIJRI";

  const nameParts = (card.driverName ?? "").trim().split(/\s+/);
  const firstName = nameParts[0] ?? "";
  const familyName = nameParts.slice(1).join(" ");

  return (
    <div className="pub-card">

      <h2 className="pub-section-title">بطاقة السائق</h2>
      <Field label="رقم البطاقة" value={card.driverCardNumber} />
      <Field label="هوية السائق" value={card.driverIdentifier} />
      <Field label="الاسم الأول" value={firstName} />
      {familyName && <Field label="اسم العائلة" value={familyName} />}
      <Field label="تاريخ إصدار البطاقة" value={formatDate(card.driverCardIssueDate, isHijri)} />
      <Field label="تاريخ إنهاء البطاقة" value={formatDate(card.driverCardExpiryDate, isHijri)} />
      <Field label="نوع البطاقة" value={card.driverCardDuration} />

    </div>
  );
}
