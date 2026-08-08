export interface Admin {
  id: string;
  email: string;
}

export enum CardType {
  OPERATION = "OPERATION",
  DRIVER = "DRIVER",
}

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  [CardType.OPERATION]: "كرت تشغيل",
  [CardType.DRIVER]: "بطاقة سائق",
};

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: { field: string; message: string }[];
}

// --- Card Response Types (matching backend) ---

interface BaseCardResponse {
  id: string;
  publicId: string;
  publicAccess: boolean;
  calendarType: "GREGORIAN" | "HIJRI";
  createdAt: string;
  updatedAt: string;
}

export interface OperationCardResponse extends BaseCardResponse {
  type: CardType.OPERATION;
  organizationId: string;
  organizationName: string;
  organizationNameEn: string;
  cardNumber: string;
  cardIssueDate: string;
  cardExpiryDate: string;
  vehicleMaker: string;
  vehicleMakerEn: string;
  vehicleModel: string;
  vehicleModelEn: string;
  plateNumber: string;
  vehicleColor: string;
  vehicleColorEn: string;
  vehicleModelYear: number;
  licenseNumber: string;
  licenseCity: string;
  licenseCityEn: string;
  licenseIssueDate: string;
  licenseExpiryDate: string;
}

export interface DriverCardResponse extends BaseCardResponse {
  type: CardType.DRIVER;
  driverCardNumber: string;
  driverName: string;
  driverNameEn: string;
  driverIdentifier: string;
  driverNationality: string;
  driverDateOfBirth: string;
  driverBloodType: string;
  driverGender: string;
  driverHeight: string;
  driverWeight: string;
  driverEyeColor: string;
  driverPhone: string;
  driverCardIssueDate: string;
  driverCardExpiryDate: string;
  driverCardDuration: string;
  ownerIdentifier: string;
  ownerName: string;
  ownerNameEn: string;
}

export type CardResponse =
  | OperationCardResponse
  | DriverCardResponse;

export interface CardListResponse {
  cards: CardResponse[];
  pagination: Pagination;
}

// --- Form Data Types ---

export interface OperationCardFormData {
  type: CardType.OPERATION;
  organizationId: string;
  organizationName: string;
  organizationNameEn?: string;
  cardNumber: string;
  cardIssueDate: string;
  cardExpiryDate: string;
  vehicleMaker: string;
  vehicleMakerEn?: string;
  vehicleModel: string;
  vehicleModelEn?: string;
  plateNumber: string;
  vehicleColor: string;
  vehicleColorEn?: string;
  vehicleModelYear: number;
  licenseNumber?: string;
  licenseCity?: string;
  licenseCityEn?: string;
  licenseIssueDate?: string;
  licenseExpiryDate?: string;
  publicAccess?: boolean;
  calendarType?: "GREGORIAN" | "HIJRI";
}

export interface DriverCardFormData {
  type: CardType.DRIVER;
  driverCardNumber: string;
  driverName: string;
  driverNameEn?: string;
  driverIdentifier: string;
  driverNationality?: string;
  driverDateOfBirth?: string;
  driverBloodType?: string;
  driverGender?: string;
  driverHeight?: string;
  driverWeight?: string;
  driverEyeColor?: string;
  driverPhone?: string;
  driverCardIssueDate: string;
  driverCardExpiryDate: string;
  driverCardDuration: string;
  ownerIdentifier: string;
  ownerName: string;
  ownerNameEn?: string;
  publicAccess?: boolean;
  calendarType?: "GREGORIAN" | "HIJRI";
}

export type CardFormData =
  | OperationCardFormData
  | DriverCardFormData;
