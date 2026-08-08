import { Prisma } from "@prisma/client";
import { prisma } from "../database/prisma";
import { CardType } from "../types";

function buildSearchFilter(search?: string): Prisma.CardWhereInput["OR"] {
  if (!search) return undefined;
  const searchableFields = [
    "organizationName", "organizationNameEn", "organizationId",
    "cardNumber", "licenseNumber", "plateNumber",
    "vehicleMaker", "vehicleMakerEn", "vehicleModel", "vehicleModelEn",
    "licenseCity", "licenseCityEn",
    "driverName", "driverNameEn", "driverIdentifier", "driverNationality", "driverPhone",
    "driverCardNumber", "ownerIdentifier", "ownerName", "ownerNameEn",
  ] as const;
  return searchableFields.map((field) => ({
    [field]: { contains: search, mode: "insensitive" as const },
  }));
}

export const cardRepository = {
  findMany(params: {
    skip?: number;
    take?: number;
    search?: string;
    publicAccess?: boolean;
    type?: CardType;
    orderBy?: Prisma.CardOrderByWithRelationInput;
  }) {
    const { skip, take, search, publicAccess, type, orderBy } = params;
    const where: Prisma.CardWhereInput = {};
    const or = buildSearchFilter(search);
    if (or) where.OR = or;
    if (publicAccess !== undefined) where.publicAccess = publicAccess;
    if (type) where.type = type;
    return prisma.card.findMany({
      where,
      skip,
      take,
      orderBy: orderBy || { createdAt: "desc" },
    });
  },

  count(params: { search?: string; publicAccess?: boolean; type?: CardType }) {
    const { search, publicAccess, type } = params;
    const where: Prisma.CardWhereInput = {};
    const or = buildSearchFilter(search);
    if (or) where.OR = or;
    if (publicAccess !== undefined) where.publicAccess = publicAccess;
    if (type) where.type = type;
    return prisma.card.count({ where });
  },

  findById(id: string) {
    return prisma.card.findUnique({ where: { id } });
  },

  findByPublicId(publicId: string) {
    return prisma.card.findUnique({ where: { publicId } });
  },

  create(data: Prisma.CardCreateInput) {
    return prisma.card.create({ data });
  },

  update(id: string, data: Prisma.CardUpdateInput) {
    return prisma.card.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.card.delete({ where: { id } });
  },
};
