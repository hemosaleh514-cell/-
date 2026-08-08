import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthRequest, AuthPayload } from "../types";
import { env } from "../config/env";
import { sendUnauthorized } from "../utils/response";

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.token;

  if (!token) {
    return sendUnauthorized(res, "يرجى تسجيل الدخول");
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthPayload;
    req.admin = payload;
    next();
  } catch {
    return sendUnauthorized(res, "الجلسة منتهية، يرجى تسجيل الدخول مرة أخرى");
  }
}
