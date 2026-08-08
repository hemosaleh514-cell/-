import { Prisma } from "@prisma/client";
import { cardRepository } from "../repositories/card.repository";
import { CardType, CardResponse, CardCreateDTO } from "../types";

class CardServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function iso(d: Date | string | null | undefined): string {
  if (!d) return "";
  if (typeof d === "string") return d;
  return d.toISOString();
}

function validateDates(data: CardCreateDTO) {
  if (data.type === CardType.OPERATION) {
    if (data.cardIssueDate > data.cardExpiryDate) {
      throw new CardServiceError("تاريخ انتهاء البطاقة يجب أن يكون بعد تاريخ الإصدار");
    }
    if (data.licenseIssueDate && data.licenseExpiryDate &&
        data.licenseIssueDate > data.licenseExpiryDate) {
      throw new CardServiceError("تاريخ انتهاء الترخيص يجب أن يكون بعد تاريخ الإصدار");
    }
  } else if (data.driverCardIssueDate > data.driverCardExpiryDate) {
    throw new CardServiceError("تاريخ انتهاء البطاقة يجب أن يكون بعد تاريخ الإصدار");
  }
}

function mapCardToResponse(card: any): CardResponse {
  const base = {
    id: card.id,
    publicId: card.publicId,
    publicAccess: card.publicAccess,
    createdAt: iso(card.createdAt),
    updatedAt: iso(card.updatedAt),
  };

  switch (card.type as CardType) {
    case CardType.OPERATION:
      return {
        ...base,
        type: CardType.OPERATION,
        organizationId: card.organizationId ?? "",
        organizationName: card.organizationName ?? "",
        organizationNameEn: card.organizationNameEn ?? "",
        cardNumber: card.cardNumber ?? "",
        cardIssueDate: iso(card.cardIssueDate),
        cardExpiryDate: iso(card.cardExpiryDate),
        vehicleMaker: card.vehicleMaker ?? "",
        vehicleMakerEn: card.vehicleMakerEn ?? "",
        vehicleModel: card.vehicleModel ?? "",
        vehicleModelEn: card.vehicleModelEn ?? "",
        plateNumber: card.plateNumber ?? "",
        vehicleColor: card.vehicleColor ?? "",
        vehicleColorEn: card.vehicleColorEn ?? "",
        vehicleModelYear: card.vehicleModelYear ?? 0,
        licenseNumber: card.licenseNumber ?? "",
        licenseCity: card.licenseCity ?? "",
        licenseCityEn: card.licenseCityEn ?? "",
        licenseIssueDate: iso(card.licenseIssueDate),
        licenseExpiryDate: iso(card.licenseExpiryDate),
      };
    case CardType.DRIVER:
      return {
        ...base,
        type: CardType.DRIVER,
        driverCardNumber: card.driverCardNumber ?? "",
        driverName: card.driverName ?? "",
        driverNameEn: card.driverNameEn ?? "",
        driverIdentifier: card.driverIdentifier ?? "",
        driverNationality: card.driverNationality ?? "",
        driverDateOfBirth: card.driverDateOfBirth ?? "",
        driverBloodType: card.driverBloodType ?? "",
        driverGender: card.driverGender ?? "",
        driverHeight: card.driverHeight ?? "",
        driverWeight: card.driverWeight ?? "",
        driverEyeColor: card.driverEyeColor ?? "",
        driverPhone: card.driverPhone ?? "",
        driverCardIssueDate: iso(card.driverCardIssueDate),
        driverCardExpiryDate: iso(card.driverCardExpiryDate),
        driverCardDuration: card.driverCardDuration ?? "",
        ownerIdentifier: card.ownerIdentifier ?? "",
        ownerName: card.ownerName ?? "",
        ownerNameEn: card.ownerNameEn ?? "",
      };
  }
}

function buildCreateInput(data: CardCreateDTO): Prisma.CardCreateInput {
  const base = { publicAccess: data.publicAccess ?? false };

  switch (data.type) {
    case CardType.OPERATION:
      return {
        ...base,
        type: CardType.OPERATION,
        organizationId: data.organizationId,
        organizationName: data.organizationName,
        organizationNameEn: data.organizationNameEn ?? "",
        cardNumber: data.cardNumber,
        cardIssueDate: data.cardIssueDate,
        cardExpiryDate: data.cardExpiryDate,
        vehicleMaker: data.vehicleMaker,
        vehicleMakerEn: data.vehicleMakerEn ?? "",
        vehicleModel: data.vehicleModel,
        vehicleModelEn: data.vehicleModelEn ?? "",
        plateNumber: data.plateNumber,
        vehicleColor: data.vehicleColor,
        vehicleColorEn: data.vehicleColorEn ?? "",
        vehicleModelYear: data.vehicleModelYear,
        licenseNumber: data.licenseNumber ?? null,
        licenseCity: data.licenseCity ?? null,
        licenseCityEn: data.licenseCityEn ?? "",
        licenseIssueDate: data.licenseIssueDate ?? null,
        licenseExpiryDate: data.licenseExpiryDate ?? null,
      };
    case CardType.DRIVER:
      return {
        ...base,
        type: CardType.DRIVER,
        driverCardNumber: data.driverCardNumber,
        driverName: data.driverName,
        driverNameEn: data.driverNameEn ?? "",
        driverIdentifier: data.driverIdentifier,
        driverNationality: data.driverNationality ?? "",
        driverDateOfBirth: data.driverDateOfBirth ?? "",
        driverBloodType: data.driverBloodType ?? "",
        driverGender: data.driverGender ?? "",
        driverHeight: data.driverHeight ?? "",
        driverWeight: data.driverWeight ?? "",
        driverEyeColor: data.driverEyeColor ?? "",
        driverPhone: data.driverPhone ?? "",
        driverCardIssueDate: data.driverCardIssueDate,
        driverCardExpiryDate: data.driverCardExpiryDate,
        driverCardDuration: data.driverCardDuration,
        ownerIdentifier: data.ownerIdentifier,
        ownerName: data.ownerName,
        ownerNameEn: data.ownerNameEn ?? "",
      };
  }
}

export const cardService = {
  async list(params: {
    page?: number;
    limit?: number;
    search?: string;
    publicAccess?: string;
    type?: CardType;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 10));
    const publicAccessFilter =
      params.publicAccess === "true" ? true
        : params.publicAccess === "false" ? false
          : undefined;

    const [cards, total] = await Promise.all([
      cardRepository.findMany({
        skip: (page - 1) * limit,
        take: limit,
        search: params.search,
        publicAccess: publicAccessFilter,
        type: params.type,
        orderBy: { createdAt: "desc" },
      }),
      cardRepository.count({
        search: params.search,
        publicAccess: publicAccessFilter,
        type: params.type,
      }),
    ]);

    return {
      cards: cards.map(mapCardToResponse),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  async getById(id: string) {
    const card = await cardRepository.findById(id);
    if (!card) throw new CardServiceError("البطاقة غير موجودة", 404);
    return mapCardToResponse(card);
  },

  async create(data: CardCreateDTO) {
    validateDates(data);
    const createData = buildCreateInput(data);
    const card = await cardRepository.create(createData);
    return mapCardToResponse(card);
  },

  async update(id: string, data: CardCreateDTO) {
    const existing = await cardRepository.findById(id);
    if (!existing) throw new CardServiceError("البطاقة غير موجودة", 404);
    validateDates(data);
    const updateData = buildCreateInput(data);
    const card = await cardRepository.update(id, updateData);
    return mapCardToResponse(card);
  },

  async delete(id: string) {
    const existing = await cardRepository.findById(id);
    if (!existing) throw new CardServiceError("البطاقة غير موجودة", 404);
    await cardRepository.delete(id);
  },

  async updatePublicAccess(id: string, publicAccess: boolean) {
    const existing = await cardRepository.findById(id);
    if (!existing) throw new CardServiceError("البطاقة غير موجودة", 404);
    const card = await cardRepository.update(id, { publicAccess });
    return mapCardToResponse(card);
  },

  async getPublicCard(publicId: string): Promise<Omit<CardResponse, "id">> {
    const card = await cardRepository.findByPublicId(publicId);
    if (!card) throw new CardServiceError("البطاقة غير موجودة", 404);
    if (!card.publicAccess) throw new CardServiceError("البطاقة غير متاحة حالياً", 403);
    const { id, ...rest } = mapCardToResponse(card);
    return rest;
  },

  async getCardForPdf(id: string) {
    const card = await cardRepository.findById(id);
    if (!card) throw new CardServiceError("البطاقة غير موجودة", 404);
    return card;
  },
};
