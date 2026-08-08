import { useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { OperationCardFormData, CardType } from "../../types";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Toggle } from "../ui/Toggle";
import { Select } from "../ui/Select";
import { HijriDateInput } from "../ui/HijriDateInput";

interface Props {
  defaultValues?: Partial<OperationCardFormData>;
  initialStep?: number;
  onSubmit: (data: OperationCardFormData) => Promise<void>;
  isSubmitting?: boolean;
  onCancel?: () => void;
  submitLabel?: string;
  showInstantSave?: boolean;
}

const steps = [
  { key: "org", title: "بيانات المنشأة" },
  { key: "license", title: "بيانات الترخيص" },
  { key: "card", title: "بيانات كرت التشغيل" },
  { key: "vehicle", title: "بيانات المركبة" },
  { key: "review", title: "مراجعة" },
];

const defaults: OperationCardFormData = {
  type: CardType.OPERATION,
  organizationId: "",
  organizationName: "",
  organizationNameEn: "",
  cardNumber: "",
  cardIssueDate: "",
  cardExpiryDate: "",
  vehicleMaker: "",
  vehicleMakerEn: "",
  vehicleModel: "",
  vehicleModelEn: "",
  plateNumber: "",
  vehicleColor: "",
  vehicleColorEn: "",
  vehicleModelYear: "" as unknown as number,
  licenseNumber: "",
  licenseCity: "",
  licenseCityEn: "",
  publicAccess: false,
  calendarType: "GREGORIAN",
};

const R = (msg: string) => ({ required: msg });

const validateDateOrder = (issue: string, expiry: string) => {
  if (!issue || !expiry) return true;
  const normalize = (d: string) => {
    const parts = d.replace(/\//g, '-').split('-');
    if (parts.length !== 3) return d;
    return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
  };
  return normalize(expiry) >= normalize(issue) || "تاريخ الانتهاء يجب أن يكون بعد تاريخ الإصدار";
};

export function OperationCardForm({ defaultValues, initialStep = 0, onSubmit, isSubmitting, onCancel, submitLabel, showInstantSave }: Props) {
  const [step, setStep] = useState(initialStep);
  const { register, handleSubmit, watch, trigger, formState: { errors }, setValue, getValues, control } = useForm<OperationCardFormData>({
    defaultValues: defaultValues || defaults,
  });

  const publicAccess = watch("publicAccess");

  const nextStep = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const handleNext = useCallback(async () => {
    const fieldGroups: (keyof OperationCardFormData)[][] = [
      ["organizationId", "organizationName"],
      ["licenseNumber", "licenseCity"],
      ["cardNumber", "cardIssueDate", "cardExpiryDate"],
      ["vehicleMaker", "vehicleModel", "plateNumber", "vehicleColor", "vehicleModelYear"],
      [],
    ];
    const valid = await trigger(fieldGroups[step]);
    if (valid) nextStep();
  }, [step, trigger]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2 shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              i <= step ? "bg-maroon text-white" : "bg-gray-200 text-gray-500"
            }`}>{i + 1}</div>
            <span className={`text-xs ${i === step ? "text-maroon font-bold" : "text-gray-500"}`}>{s.title}</span>
            {i < steps.length - 1 && <div className="w-6 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4">
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">بيانات المنشأة</h3>
            <Input label="رقم الهوية" placeholder="مثال: 7014327469" error={errors.organizationId?.message} {...register("organizationId", R("رقم الهوية مطلوب"))} />
            <Input label="الاسم (عربي)" placeholder="اسم المنشأة بالعربية" error={errors.organizationName?.message} {...register("organizationName", R("الاسم مطلوب"))} />
            <Input label="الاسم (English)" placeholder="Organization name" error={errors.organizationNameEn?.message} {...register("organizationNameEn")} />
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">بيانات الترخيص</h3>
            <Input label="رقم الترخيص" placeholder="مثال: 11/0000359670" error={errors.licenseNumber?.message} {...register("licenseNumber")} />
            <Input label="المدينة (عربي)" placeholder="مثال: الرياض" error={errors.licenseCity?.message} {...register("licenseCity")} />
            <Input label="المدينة (English)" placeholder="مثال: Riyadh" error={errors.licenseCityEn?.message} {...register("licenseCityEn")} />
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">بيانات كرت التشغيل</h3>
            <Select 
              label="نوع التاريخ" 
              options={[
                { value: "GREGORIAN", label: "تاريخ ميلادي" },
                { value: "HIJRI", label: "تاريخ هجري" }
              ]} 
              {...register("calendarType", {
                onChange: () => {
                  setValue("cardIssueDate", "", { shouldValidate: true });
                  setValue("cardExpiryDate", "", { shouldValidate: true });
                }
              })} 
            />
            <Input label="رقم البطاقة" placeholder="مثال: 11-000697125" error={errors.cardNumber?.message} {...register("cardNumber", R("رقم البطاقة مطلوب"))} />
            
            <Controller
              name="cardIssueDate"
              control={control}
              rules={{ 
                required: "تاريخ الإصدار مطلوب", 
                pattern: watch("calendarType") === "HIJRI" ? { value: /^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/, message: "يرجى تعبئة جميع الحقول بشكل صحيح" } : undefined 
              }}
              render={({ field }) => (
                watch("calendarType") === "HIJRI" ? (
                  <HijriDateInput label="تاريخ الإصدار" value={field.value} onChange={field.onChange} error={errors.cardIssueDate?.message} />
                ) : (
                  <Input label="تاريخ الإصدار" type="date" error={errors.cardIssueDate?.message} {...field} />
                )
              )}
            />
            
            <Controller
              name="cardExpiryDate"
              control={control}
              rules={{ 
                required: "تاريخ الانتهاء مطلوب", 
                pattern: watch("calendarType") === "HIJRI" ? { value: /^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/, message: "يرجى تعبئة جميع الحقول بشكل صحيح" } : undefined,
                validate: (val) => validateDateOrder(getValues("cardIssueDate"), val)
              }}
              render={({ field }) => (
                watch("calendarType") === "HIJRI" ? (
                  <HijriDateInput label="تاريخ الانتهاء" value={field.value} onChange={field.onChange} error={errors.cardExpiryDate?.message} />
                ) : (
                  <Input label="تاريخ الانتهاء" type="date" error={errors.cardExpiryDate?.message} {...field} />
                )
              )}
            />
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">بيانات المركبة</h3>
            <Input label="الماركة (عربي)" placeholder="مثال: إيسوزو" error={errors.vehicleMaker?.message} {...register("vehicleMaker", R("الماركة مطلوبة"))} />
            <Input label="الماركة (English)" placeholder="مثال: Isuzu" error={errors.vehicleMakerEn?.message} {...register("vehicleMakerEn")} />
            <Input label="الطراز (عربي)" placeholder="مثال: بكب نصف نقل" error={errors.vehicleModel?.message} {...register("vehicleModel", R("الطراز مطلوب"))} />
            <Input label="الطراز (English)" placeholder="مثال: Pickup Truck" error={errors.vehicleModelEn?.message} {...register("vehicleModelEn")} />
            <Input label="رقم اللوحة" placeholder="مثال: أ ن 5235" error={errors.plateNumber?.message} {...register("plateNumber", R("رقم اللوحة مطلوب"))} />
            <Input label="لون المركبة (عربي)" placeholder="مثال: أبيض" error={errors.vehicleColor?.message} {...register("vehicleColor", R("لون المركبة مطلوب"))} />
            <Input label="لون المركبة (English)" placeholder="مثال: White" error={errors.vehicleColorEn?.message} {...register("vehicleColorEn")} />
            <Input label="سنة الصنع" type="number" placeholder="مثال: 2010" error={errors.vehicleModelYear?.message} {...register("vehicleModelYear", { ...R("سنة الصنع مطلوبة"), valueAsNumber: true })} />
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">مراجعة البطاقة</h3>
            <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
              <span className="text-sm font-medium text-gray-700">الوصول العام (الرابط العام)</span>
              <Toggle enabled={publicAccess ?? false} onChange={(v) => setValue("publicAccess", v)} />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>إلغاء</Button>}
          {step > 0 && <Button type="button" variant="secondary" onClick={prevStep}>السابق</Button>}
        </div>
        <div className="flex gap-2">
          {showInstantSave && step < steps.length - 1 && (
            <Button type="submit" variant="primary" loading={isSubmitting}>حفظ</Button>
          )}
          {step < steps.length - 1 ? (
            <Button type="button" variant="primary" onClick={handleNext}>التالي</Button>
          ) : (
            <Button type="submit" variant="primary" loading={isSubmitting}>{submitLabel || "إنشاء البطاقة"}</Button>
          )}
        </div>
      </div>
    </form>
  );
}
