import { apiClient } from "./client";
import { CardResponse } from "../types";

export const publicApi = {
  getCard(publicId: string) {
    return apiClient.get<{ success: boolean; data: CardResponse }>(`/public/cards/${publicId}`);
  },
};
