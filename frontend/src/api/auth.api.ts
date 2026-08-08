import { apiClient } from "./client";
import { Admin } from "../types";

export const authApi = {
  login(email: string, password: string) {
    return apiClient.post<{ success: boolean; data: Admin }>("/auth/login", {
      email,
      password,
    });
  },

  me() {
    return apiClient.get<{ success: boolean; data: Admin }>("/auth/me");
  },

  logout() {
    return apiClient.post<{ success: boolean; data: { message: string } }>("/auth/logout");
  },
};
