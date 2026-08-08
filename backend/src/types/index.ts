import { Request } from "express";

export enum CardType {
  OPERATION = "OPERATION",
  DRIVER = "DRIVER",
}

export interface AuthPayload {
  adminId: string;
  email: string;
}

export interface AuthRequest extends Request {
  admin?: AuthPayload;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
  publicAccess?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BilingualField {
  ar: string;
  en: string;
}

// Base fields shared by all card types in API responses
interface BaseCardResponse {
  id: string;
  publicId: string;
  publicAccess: boolean;
  createdAt: string;
  updatedAt: string;
}

// Operation Card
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

// Driver Card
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

// Create DTOs
export interface OperationCardCreateDTO {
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
  licenseNumber: string;
  licenseCity: string;
  licenseCityEn?: string;
  licenseIssueDate: string;
  licenseExpiryDate: string;
  publicAccess?: boolean;
}

export interface DriverCardCreateDTO {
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
}

export type CardCreateDTO =
  | OperationCardCreateDTO
  | DriverCardCreateDTO;
