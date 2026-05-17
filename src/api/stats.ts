import api from "./axios";
import type { DashboardStats } from "../types/stats";
import { mockStats } from "../data/mockData";

export const fetchDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const res = await api.get<DashboardStats>("/stats/"); // 🔥 MUHIM
    return res.data;
  } catch (error) {
    console.warn("Stats fallback ishladi");
    return mockStats;
  }
};