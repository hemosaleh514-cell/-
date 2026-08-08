import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { adminRepository } from "../repositories/admin.repository";
import { env } from "../config/env";
import { AuthPayload } from "../types";

class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const authService = {
  async login(email: string, password: string) {
    const admin = await adminRepository.findByEmail(email);
    if (!admin) {
      throw new AuthError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      throw new AuthError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }

    const payload: AuthPayload = { adminId: admin.id, email: admin.email };
    const options: SignOptions = { expiresIn: env.jwtExpiresIn as any };
    const token = jwt.sign(payload as object, env.jwtSecret, options);

    return {
      token,
      admin: { id: admin.id, email: admin.email },
    };
  },

  async me(adminId: string) {
    const admin = await adminRepository.findById(adminId);
    if (!admin) {
      throw new AuthError("المستخدم غير موجود", 404);
    }
    return { id: admin.id, email: admin.email };
  },
};
