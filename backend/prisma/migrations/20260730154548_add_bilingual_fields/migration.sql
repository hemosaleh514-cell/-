-- AlterTable
ALTER TABLE "Card" ADD COLUMN     "licenseCityEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "organizationNameEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "vehicleColorEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "vehicleMakerEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "vehicleModelEn" TEXT NOT NULL DEFAULT '';
