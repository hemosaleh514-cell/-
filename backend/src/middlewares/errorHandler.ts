import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { logger } from "../utils/logger";
import { env } from "../config/env";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  logger.error(err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "خطأ في التحقق من صحة البيانات",
      errors: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "بيانات مكررة",
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "الموارد غير موجودة",
      });
    }
  }

  const status = (err as any).statusCode || 500;
  const message = env.isProduction && status === 500 ? "خطأ داخلي في الخادم" : err.message;

  return res.status(status).json({
    success: false,
    message,
  });
}
