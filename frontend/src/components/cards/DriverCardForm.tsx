import { useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { DriverCardFormData, CardType } from "../../types";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Toggle } from "../ui/Toggle";
import { Select } from "../ui/Select";
import { HijriDateInput } from "../ui/HijriDateInput";

interface Props {
  defaultValues?: Partial<DriverCardFormData>;
  initialStep?: number;
  onSubmit: (data: DriverCardFormData) => Promise<void>;
  isSubmitting?: boolean;
  onCancel?: () => void;
  submitLabel?: string;
  showInstantSave?: boolean;
}

const steps = [
  { key: "driver", title: "بيانات السائق" },
  { key: "validity", title: "صلاحية البطاقة" },
  { key: "owner", title: "بيانات المالك" },
  { key: "review", title: "مراجعة" },
];

const defaults: DriverCardFormData = {
  type: CardType.DRIVER,
  driverCardNumber: "",
  driverName: "",
  driverNameEn: "",
  driverIdentifier: "",
  driverCardIssueDate: "",
  driverCardExpiryDate: "",
  driverCardDuration: "",
  ownerIdentifier: "",
  ownerName: "",
  ownerNameEn: "",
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

export function DriverCardForm({ defaultValues, initialStep = 0, onSubmit, isSubmitting, onCancel, submitLabel, showInstantSave }: Props) {
  const [step, setStep] = useState(initialStep);
  const { register, handleSubmit, watch, trigger, formState: { errors }, setValue, getValues, control } = useForm<DriverCardFormData>({
    defaultValues: defaultValues || defaults,
  });

  const publicAccess = watch("publicAccess");

  const nextStep = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const handleNext = useCallback(async () => {
    const fieldGroups: (keyof DriverCardFormData)[][] = [
      ["driverCardNumber", "driverName", "driverIdentifier"],
      ["driverCardIssueDate", "driverCardExpiryDate", "driverCardDuration"],
      ["ownerIdentifier", "ownerName"],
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
            <h3 className="text-lg font-bold text-gray-900 mb-4">بيانات السائق</h3>
            <Input label="رقم بطاقة السائق" placeholder="رقم بطاقة السائق" error={errors.driverCardNumber?.message} {...register("driverCardNumber", R("رقم بطاقة السائق مطلوب"))} />
            <Input label="اسم السائق (عربي)" placeholder="اسم السائق بالعربية" error={errors.driverName?.message} {...register("driverName", R("اسم السائق مطلوب"))} />
            <Input label="اسم السائق (English)" placeholder="Driver name" error={errors.driverNameEn?.message} {...register("driverNameEn")} />
            <Input label="رقم هوية السائق" placeholder="رقم الهوية" error={errors.driverIdentifier?.message} {...register("driverIdentifier", R("رقم هوية السائق مطلوب"))} />
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">صلاحية البطاقة</h3>
            <Select 
              label="نوع التاريخ" 
              options={[
                { value: "GREGORIAN", label: "تاريخ ميلادي" },
                { value: "HIJRI", label: "تاريخ هجري" }
              ]} 
              {...register("calendarType", {
                onChange: () => {
                  setValue("driverCardIssueDate", "", { shouldValidate: true });
                  setValue("driverCardExpiryDate", "", { shouldValidate: true });
                }
              })} 
            />
            <Controller
              name="driverCardIssueDate"
              control={control}
              rules={{ 
                required: "تاريخ الإصدار مطلوب", 
                pattern: watch("calendarType") === "HIJRI" ? { value: /^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/, message: "يرجى تعبئة جميع الحقول بشكل صحيح" } : undefined 
              }}
              render={({ field }) => (
                watch("calendarType") === "HIJRI" ? (
                  <HijriDateInput label="تاريخ الإصدار" value={field.value} onChange={field.onChange} error={errors.driverCardIssueDate?.message} />
                ) : (
                  <Input label="تاريخ الإصدار" type="date" error={errors.driverCardIssueDate?.message} {...field} />
                )
              )}
            />
            
            <Controller
              name="driverCardExpiryDate"
              control={control}
              rules={{ 
                required: "تاريخ الانتهاء مطلوب", 
                pattern: watch("calendarType") === "HIJRI" ? { value: /^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/, message: "يرجى تعبئة جميع الحقول بشكل صحيح" } : undefined,
                validate: (val) => validateDateOrder(getValues("driverCardIssueDate"), val)
              }}
              render={({ field }) => (
                watch("calendarType") === "HIJRI" ? (
                  <HijriDateInput label="تاريخ الانتهاء" value={field.value} onChange={field.onChange} error={errors.driverCardExpiryDate?.message} />
                ) : (
                  <Input label="تاريخ الانتهاء" type="date" error={errors.driverCardExpiryDate?.message} {...field} />
                )
              )}
            />
            <Input label="المدة" placeholder="مثال: سنة واحدة" error={errors.driverCardDuration?.message} {...register("driverCardDuration", R("المدة مطلوبة"))} />
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">بيانات المالك</h3>
            <Input label="رقم هوية المالك" placeholder="رقم الهوية" error={errors.ownerIdentifier?.message} {...register("ownerIdentifier", R("رقم هوية المالك مطلوب"))} />
            <Input label="اسم المالك (عربي)" placeholder="اسم المالك بالعربية" error={errors.ownerName?.message} {...register("ownerName", R("اسم المالك مطلوب"))} />
            <Input label="اسم المالك (English)" placeholder="Owner name" error={errors.ownerNameEn?.message} {...register("ownerNameEn")} />
          </div>
        )}
        {step === 3 && (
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
