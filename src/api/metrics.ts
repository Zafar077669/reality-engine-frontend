import api from "./axios";

export type Metric = {
  metric: "cpu" | "ram" | "disk";
  metric_value: number;
  created_at: string;
};

export type MetricsChartData = {
  labels: string[];
  cpu: number[];
  ram: number[];
  disk: number[];
};

export const fetchMetrics = async (): Promise<MetricsChartData> => {
  const res = await api.get<Metric[]>("/signals/metrics/");
  const data = res.data;

  const map = new Map<string, { cpu: number; ram: number; disk: number }>();

  data.forEach((item) => {
    const time = new Date(item.created_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (!map.has(time)) {
      map.set(time, { cpu: 0, ram: 0, disk: 0 });
    }

    const bucket = map.get(time)!;
    bucket[item.metric] = item.metric_value;
  });

  const labels: string[] = [];
  const cpu: number[] = [];
  const ram: number[] = [];
  const disk: number[] = [];

  map.forEach((val, key) => {
    labels.push(key);
    cpu.push(val.cpu);
    ram.push(val.ram);
    disk.push(val.disk);
  });

  return { labels, cpu, ram, disk };
};