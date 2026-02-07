import { apiRequest } from "./api";

export type RealtimeTemperature = {
  temperature?: number;
  humidity?: number;
  timestamp?: string | number;
  [k: string]: unknown;
} | null;

export async function getRealtimeTemperature(): Promise<RealtimeTemperature> {
  const data = await apiRequest<{
    success: boolean;
    data: RealtimeTemperature;
  }>("/api/temperature/realtime");
  return data.data ?? null;
}

export type TemperatureLog = {
  id?: string;
  temperature: number;
  humidity: number;
  timestamp?: any;
  createdAt?: any;
};

export async function getTemperatureLogs(
  limit = 50,
): Promise<TemperatureLog[]> {
  const data = await apiRequest<{
    success: boolean;
    count: number;
    logs: TemperatureLog[];
  }>("/api/temperature/logs", { query: { limit } });
  return data.logs ?? [];
}

export async function getTemperatureState(): Promise<unknown> {
  return apiRequest("/api/temperature/state");
}

export async function updateTemperatureConfig(params: {
  threshold?: number;
  saveIntervalMinutes?: number;
}): Promise<unknown> {
  return apiRequest("/api/temperature/config", {
    method: "POST",
    body: params,
  });
}

export async function resetTemperatureState(): Promise<unknown> {
  return apiRequest("/api/temperature/reset", { method: "POST" });
}

export async function sendTemperatureData(params: {
  temperature: number;
  humidity: number;
  forceSave?: boolean;
}): Promise<unknown> {
  return apiRequest("/api/temperature/data", {
    method: "POST",
    body: params,
  });
}

export async function sendBulkTemperatureData(
  data: Array<{ temperature: number; humidity: number }>,
): Promise<unknown> {
  return apiRequest("/api/temperature/bulk", {
    method: "POST",
    body: { data },
  });
}
