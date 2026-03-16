export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Signal {
  id: number;
  company: any; // Vaqtincha 'any' qilamiz, xato yo'qolishi uchun
  response_time_ms: number;
  error_rate_percent: number;
  severity: Severity;
  created_at: string;
}