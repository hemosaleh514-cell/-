import { PrismaClient } from "@prisma/client";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export const prisma = new PrismaClient({
  log: env.isDevelopment
    ? [{ emit: "event", level: "query" }, "info", "warn", "error"]
    : ["warn", "error"],
});

if (env.isDevelopment) {
  prisma.$on("query" as never, (e: any) => {
    logger.debug(`Query: ${e.query} - ${e.duration}ms`);
  });
}
