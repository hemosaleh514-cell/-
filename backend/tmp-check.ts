import { PrismaClient } from "@prisma/client";
import { cardService } from "./src/services/card.service";

const prisma = new PrismaClient();

async function main() {
  const card = await prisma.card.findUnique({
    where: { id: "57328a14-eecc-43bf-b57d-9357a4d73f6c" },
  });
  console.log("DB raw:", JSON.stringify(card, null, 2));

  const response = await cardService.getById("57328a14-eecc-43bf-b57d-9357a4d73f6c");
  console.log("API response dates:", {
    driverCardIssueDate: response.driverCardIssueDate,
    driverCardExpiryDate: response.driverCardExpiryDate,
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
