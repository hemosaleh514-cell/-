import { z } from "zod";
import { CardType } from "../types";

const dateString = z.string().trim().transform(val => {
  let normalized = val.replace(/\//g, '-');
  const parts = normalized.split('-');
  if (parts.length === 3) {
    const y = parts[0];
    const m = parts[1].padStart(2, '0');
    const d = parts[2].padStart(2, '0');
    normalized = `${y}-${m}-${d}`;
  }
  return normalized;
}).refine(val => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(val), {
  message: "التاريخ يجب أن يكون بصيغة YYYY-MM-DD (مثال: \u202A1445-09-02\u202C)"
});

const operationFields = {
  type: z.literal(CardType.OPERATION),
  organizationId: z.string().min(1, "رقم الهوية مطلوب").max(100, "رقم الهوية طويل جداً"),
  organizationName: z.string().min(1, "الاسم مطلوب").max(200, "الاسم طويل جداً"),
  organizationNameEn: z.string().optional().default(""),
  cardNumber: z.string().min(1, "رقم البطاقة مطلوب").max(50, "رقم البطاقة طويل جداً"),
  cardIssueDate: dateString,
  cardExpiryDate: dateString,
  vehicleMaker: z.string().min(1, "الماركة مطلوبة").max(100, "الماركة طويلة جداً"),
  vehicleMakerEn: z.string().optional().default(""),
  vehicleModel: z.string().min(1, "الطراز مطلوب").max(100, "الطراز طويل جداً"),
  vehicleModelEn: z.string().optional().default(""),
  plateNumber: z.string().min(1, "رقم اللوحة مطلوب").max(50, "رقم اللوحة طويل جداً"),
  vehicleColor: z.string().min(1, "لون المركبة مطلوب").max(50, "لون المركبة طويل جداً"),
  vehicleColorEn: z.string().optional().default(""),
  vehicleModelYear: z.number().int("سنة الصنع يجب أن تكون رقماً صحيحاً").min(1900).max(2099),
  licenseNumber: z.string().trim().optional().default(""),
  licenseCity: z.string().trim().optional().default(""),
  licenseCityEn: z.string().trim().optional().default(""),
  licenseIssueDate: z.string().trim().optional(),
  licenseExpiryDate: z.string().trim().optional(),
  publicAccess: z.boolean().optional().default(false),
  calendarType: z.enum(["GREGORIAN", "HIJRI"]).optional().default("GREGORIAN"),
};

const driverFields = {
  type: z.literal(CardType.DRIVER),
  driverCardNumber: z.string().min(1, "رقم بطاقة السائق مطلوب").max(50),
  driverName: z.string().min(1, "اسم السائق مطلوب").max(200),
  driverNameEn: z.string().optional().default(""),
  driverIdentifier: z.string().min(1, "رقم هوية السائق مطلوب").max(100),
  driverCardIssueDate: dateString,
  driverCardExpiryDate: dateString,
  driverCardDuration: z.string().min(1, "مدة البطاقة مطلوبة").max(50),
  ownerIdentifier: z.string().min(1, "رقم هوية المالك مطلوب").max(100),
  ownerName: z.string().min(1, "اسم المالك مطلوب").max(200),
  ownerNameEn: z.string().optional().default(""),
  publicAccess: z.boolean().optional().default(false),
  calendarType: z.enum(["GREGORIAN", "HIJRI"]).optional().default("GREGORIAN"),
};

export const createOperationCardSchema = z.object(operationFields)
  .refine((d) => d.cardIssueDate <= d.cardExpiryDate, {
    message: "تاريخ انتهاء البطاقة يجب أن يكون بعد تاريخ الإصدار",
    path: ["cardExpiryDate"],
  });

export const createDriverCardSchema = z.object(driverFields)
  .refine((d) => d.driverCardIssueDate <= d.driverCardExpiryDate, {
    message: "تاريخ انتهاء البطاقة يجب أن يكون بعد تاريخ الإصدار",
    path: ["driverCardExpiryDate"],
  });

export const publicAccessSchema = z.object({
  publicAccess: z.boolean(),
});

export function getCardSchema(type: CardType) {
  switch (type) {
    case CardType.OPERATION: return createOperationCardSchema;
    case CardType.DRIVER: return createDriverCardSchema;
  }
}
