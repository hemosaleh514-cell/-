import { Response } from "express";

export function sendSuccess(res: Response, data: unknown, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function sendError(res: Response, message: string, status = 400, errors?: unknown[]) {
  return res.status(status).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}

export function sendNotFound(res: Response, message = "الموارد غير موجودة") {
  return sendError(res, message, 404);
}

export function sendUnauthorized(res: Response, message = "غير مصرح") {
  return sendError(res, message, 401);
}

export function sendForbidden(res: Response, message = "لا توجد صلاحية") {
  return sendError(res, message, 403);
}
