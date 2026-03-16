import api from "./axios";
import type { DashboardStats } from "../types/stats";

export const fetchDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>("/stats/");
  return response.data;
};