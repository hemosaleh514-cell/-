import { apiClient } from "./client";
import { CardResponse, CardListResponse, CardFormData } from "../types";

export const cardsApi = {
  list(params?: { page?: number; limit?: number; search?: string; publicAccess?: string; type?: string }) {
    return apiClient.get<{ success: boolean; data: CardListResponse }>("/cards", { params });
  },

  getById(id: string) {
    return apiClient.get<{ success: boolean; data: CardResponse }>(`/cards/${id}`);
  },

  create(data: CardFormData) {
    return apiClient.post<{ success: boolean; data: CardResponse }>("/cards", data);
  },

  update(id: string, data: CardFormData) {
    return apiClient.put<{ success: boolean; data: CardResponse }>(`/cards/${id}`, data);
  },

  delete(id: string) {
    return apiClient.delete<{ success: boolean; data: { message: string } }>(`/cards/${id}`);
  },

  updatePublicAccess(id: string, publicAccess: boolean) {
    return apiClient.patch<{ success: boolean; data: CardResponse }>(`/cards/${id}/public-access`, { publicAccess });
  },

  getPdfUrl(id: string) {
    return `${apiClient.defaults.baseURL}/cards/${id}/pdf`;
  },

  getQr(id: string) {
    return apiClient.get<{ success: boolean; data: { qrDataUrl: string; publicUrl: string } }>(`/cards/${id}/qr`);
  },
};
