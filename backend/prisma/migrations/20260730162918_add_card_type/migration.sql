/*
  Warnings:

  - Added the required column `type` to the `Card` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CardType" AS ENUM ('OPERATION', 'DRIVER', 'ROAD_FREIGHT_INDIVIDUAL');

-- AlterTable
ALTER TABLE "Card" ADD COLUMN     "cardRenewDate" TIMESTAMP(3),
ADD COLUMN     "driverCardDuration" TEXT,
ADD COLUMN     "driverCardExpiryDate" TIMESTAMP(3),
ADD COLUMN     "driverCardIssueDate" TIMESTAMP(3),
ADD COLUMN     "driverCardNumber" TEXT,
ADD COLUMN     "driverIdentifier" TEXT,
ADD COLUMN     "driverName" TEXT,
ADD COLUMN     "driverNameEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "ownerIdentifier" TEXT,
ADD COLUMN     "ownerName" TEXT,
ADD COLUMN     "ownerNameEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "ownerUserIdNumber" TEXT,
ADD COLUMN     "ownerUserName" TEXT,
ADD COLUMN     "ownerUserNameEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "type" "CardType" NOT NULL,
ALTER COLUMN "organizationId" DROP NOT NULL,
ALTER COLUMN "organizationName" DROP NOT NULL,
ALTER COLUMN "cardNumber" DROP NOT NULL,
ALTER COLUMN "cardIssueDate" DROP NOT NULL,
ALTER COLUMN "cardExpiryDate" DROP NOT NULL,
ALTER COLUMN "vehicleMaker" DROP NOT NULL,
ALTER COLUMN "vehicleModel" DROP NOT NULL,
ALTER COLUMN "plateNumber" DROP NOT NULL,
ALTER COLUMN "vehicleColor" DROP NOT NULL,
ALTER COLUMN "vehicleModelYear" DROP NOT NULL,
ALTER COLUMN "licenseNumber" DROP NOT NULL,
ALTER COLUMN "licenseCity" DROP NOT NULL,
ALTER COLUMN "licenseIssueDate" DROP NOT NULL,
ALTER COLUMN "licenseExpiryDate" DROP NOT NULL;
