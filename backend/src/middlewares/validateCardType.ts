import { Request, Response, NextFunction } from "express";
import { CardType } from "../types";
import { getCardSchema } from "../schemas/card.schema";
import { sendError } from "../utils/response";

export function validateCardType(req: Request, res: Response, next: NextFunction) {
  const { type } = req.body;

  if (!type || !Object.values(CardType).includes(type)) {
    return sendError(res, "نوع البطاقة غير صالح. يجب أن يكون أحد: OPERATION, DRIVER", 400);
  }

  const schema = getCardSchema(type as CardType);
  if (!schema) {
    return sendError(res, "نوع البطاقة غير مدعوم", 400);
  }

  try {
    const data = schema.parse(req.body);
    req.body = data;
    next();
  } catch (err) {
    next(err);
  }
}
