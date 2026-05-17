import api from "./axios";

export type Signal = {
  id: number;
  severity: "low" | "medium" | "high" | "warning" | "critical";
  metric: string | null;
  metric_value: number | null;
  response_time_ms: number | null;
  error_rate_percent: number;
  created_at: string;
  status: "open" | "resolved";
};

export const fetchSignals = async (): Promise<Signal[]> => {
  const res = await api.get("/signals/");
  return res.data;
};