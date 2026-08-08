import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD || "Admin@123456";

  const existingAdmin = await prisma.admin.findUnique({ where: { email } });
  if (existingAdmin) {
    console.log(`Admin already exists: ${email}`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.admin.create({
      data: { email, passwordHash },
    });
    console.log(`Admin created: ${email}`);
  }

  const existingOperation = await prisma.card.findFirst({ where: { type: "OPERATION" } });
  if (!existingOperation) {
    await prisma.card.create({
      data: {
        type: "OPERATION",
        organizationId: "7014327469",
        organizationName: "مؤسسة حسين محمد احمد غوري التجارية",
        organizationNameEn: "Hussein Trading Est.",
        cardNumber: "11-000697125",
        cardIssueDate: "2026-07-28",
        cardExpiryDate: "2027-07-28",
        vehicleMaker: "إيسوزو",
        vehicleMakerEn: "Isuzu",
        vehicleModel: "بكب نصف نقل",
        vehicleModelEn: "Pickup Truck",
        plateNumber: "أ ن 5235",
        vehicleColor: "أبيض",
        vehicleColorEn: "White",
        vehicleModelYear: 2010,
        licenseNumber: "11/0000359670",
        licenseCity: "الرياض",
        licenseCityEn: "Riyadh",
        licenseIssueDate: "2021-02-13",
        licenseExpiryDate: "2027-02-13",
        publicAccess: true,
      },
    });
    console.log("Sample operation card created");
  }

  const existingDriver = await prisma.card.findFirst({ where: { type: "DRIVER" } });
  if (!existingDriver) {
    await prisma.card.create({
      data: {
        type: "DRIVER",
        driverCardNumber: "59.00416290",
        driverName: "خالد عبدالله السلمي",
        driverNameEn: "Khaled Abdullah Al-Sulami",
        driverIdentifier: "2436474338",
        driverNationality: "سعودي",
        driverDateOfBirth: "1410-07-15",
        driverBloodType: "O+",
        driverGender: "ذكر",
        driverHeight: "175",
        driverWeight: "80",
        driverEyeColor: "بني",
        driverPhone: "7050398804",
        driverCardIssueDate: "2026-06-24",
        driverCardExpiryDate: "2027-06-26",
        driverCardDuration: "سنة واحدة",
        ownerIdentifier: "7014327469",
        ownerName: "مؤسسة حسين محمد احمد غوري التجارية",
        ownerNameEn: "Hussein Trading Est.",
        publicAccess: true,
      },
    });
    console.log("Sample driver card created");
  }

}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
