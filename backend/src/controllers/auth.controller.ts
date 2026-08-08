import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { authService } from "../services/auth.service";
import { sendSuccess, sendError } from "../utils/response";
import { env } from "../config/env";

export const authController = {
  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      res.cookie("token", result.token, {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: env.isProduction ? "strict" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
      });

      return sendSuccess(res, result.admin);
    } catch (err) {
      next(err);
    }
  },

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const admin = await authService.me(req.admin!.adminId);
      return sendSuccess(res, admin);
    } catch (err) {
      next(err);
    }
  },

  async logout(_req: AuthRequest, res: Response) {
    res.clearCookie("token", { path: "/" });
    return sendSuccess(res, { message: "تم تسجيل الخروج" });
  },
};
