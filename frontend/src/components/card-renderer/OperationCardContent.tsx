import { OperationCardResponse } from "../../types";
import { formatDate } from "../../utils/formatDate";

interface Props {
  card: OperationCardResponse;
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

const OPERATION_TYPE = "نقل البضائع على الطرق البرية";

export function OperationCardContent({ card }: Props) {
  const isHijri = card.calendarType === "HIJRI";

  return (
    <div className="pub-card">

      {/* ── Section 1: بيانات المنشأة/الفرد ── */}
      <h2 className="pub-section-title">بيانات المنشأة/الفرد</h2>
      <Field label="الاسم" value={card.organizationName} />

      <hr className="pub-divider" />

      {/* ── Section 2: معلومات الترخيص الرئيسي ── */}
      <h2 className="pub-section-title">معلومات الترخيص الرئيسي</h2>
      <Field label="رقم الترخيص" value={card.licenseNumber} />
      <Field label="نوع الترخيص/النشاط" value={OPERATION_TYPE} />
      <Field label="المدينة" value={card.licenseCity} />

      <hr className="pub-divider" />

      {/* ── Section 3: بيانات بطاقة التشغيل ── */}
      <h2 className="pub-section-title">بيانات بطاقة التشغيل</h2>
      <Field label="رقم البطاقة" value={card.cardNumber} />
      <Field label="نوع بطاقة التشغيل" value={OPERATION_TYPE} />
      <Field label="تاريخ الإصدار" value={formatDate(card.cardIssueDate, isHijri)} />
      <Field label="تاريخ الانتهاء" value={formatDate(card.cardExpiryDate, isHijri)} />

      <hr className="pub-divider" />

      {/* ── Section 4: بيانات المركبة ── */}
      <h2 className="pub-section-title">بيانات المركبة</h2>
      <Field label="الماركة" value={card.vehicleMaker} />
      <Field label="الطراز" value={card.vehicleModel} />
      <Field label="رقم اللوحة" value={card.plateNumber} />
      <Field label="لون المركبة" value={card.vehicleColor} />
      <Field label="سنة الصنع" value={card.vehicleModelYear} />

    </div>
  );
}
