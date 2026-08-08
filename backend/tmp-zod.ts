import { createDriverCardSchema, createOperationCardSchema } from "./src/schemas/card.schema";

const driverPayload = {
  type: "DRIVER" as const,
  driverCardNumber: "fgf",
  driverName: "gfdg",
  driverNameEn: "dfgfd",
  driverIdentifier: "ggfd",
  driverCardIssueDate: "2026-07-14",
  driverCardExpiryDate: "2026-07-31",
  driverCardDuration: "fgfdg",
  ownerIdentifier: "fdgfd",
  ownerName: "gdfg",
  ownerNameEn: "dfgfd",
  publicAccess: false,
  calendarType: "GREGORIAN" as const,
};

try {
  console.log("Driver update payload:", createDriverCardSchema.parse(driverPayload));
} catch (e: any) {
  console.log("Driver FAIL:", e.errors);
}

const opPayload = {
  type: "OPERATION" as const,
  organizationId: "7014327469",
  organizationName: "test",
  cardNumber: "11-001",
  cardIssueDate: "2026-07-28 00:00:00",
  cardExpiryDate: "2027-07-28 00:00:00",
  vehicleMaker: "x",
  vehicleModel: "y",
  plateNumber: "z",
  vehicleColor: "w",
  vehicleModelYear: 2020,
  publicAccess: false,
  calendarType: "GREGORIAN" as const,
};

try {
  createOperationCardSchema.parse(opPayload);
  console.log("Op with DB date format: PASS (unexpected)");
} catch (e: any) {
  console.log("Op with DB date format FAIL:", e.errors?.[0]?.message);
}
