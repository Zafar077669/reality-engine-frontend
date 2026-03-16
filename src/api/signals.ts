import { apiClient } from "./client";
import type { Signal } from "../types/signal";

export const fetchSignals = async (): Promise<Signal[]> => {
  try {
    const { data } = await apiClient.get("/signals/");

    // Agar backend DRF pagination bilan kelsa (Postmandagi kabi)
    if (data && data.results && Array.isArray(data.results)) {
      return data.results;
    }

    // Agar to'g'ridan-to'g'ri massiv kelsa
    if (Array.isArray(data)) {
      return data;
    }

    return [];
  } catch (error) {
    console.error("Signal yuklashda xatolik:", error);
    return [];
  }
};
