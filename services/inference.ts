import { apiRequest } from "./api";

export type InferenceHistoryItem = {
  id?: string;
  createdAt?: any;
  prediction?: any;
  features?: any;
  performance?: any;
  [k: string]: unknown;
};

export async function getInferenceHistory(
  limit = 50,
): Promise<InferenceHistoryItem[]> {
  const data = await apiRequest<{
    success: boolean;
    count?: number;
    history: InferenceHistoryItem[];
  }>("/api/inference/history", { query: { limit } });
  return (data as any).history ?? [];
}

export type PredictStoredResponse = {
  success: boolean;
  prediction: any;
  features?: any;
  performance?: any;
};

export async function predictStored(params?: {
  deviceId?: string;
  baglogCount?: number;
}): Promise<PredictStoredResponse> {
  return apiRequest<PredictStoredResponse>("/api/inference/predict-stored", {
    method: "POST",
    body: params ?? {},
  });
}

/**
 * Response from POST /api/inference/predict
 *
 * Success (200):
 *   success, message, prediksi, siklus, raw, performance
 *
 * Errors are thrown as ApiError with .data containing:
 *   400 – { error, message, nextStep }              (no active cycle)
 *   404 – { error, message, saran, cycle }           (no sensor data)
 *   503 – { error, message, circuitBreaker, prediksi } (ML down, includes fallback)
 *   500 – { error, message, prediksi: null }
 */
export type PredictResponse = {
  success: boolean;
  message: string;
  prediksi: Record<string, any> | null;
  siklus?: {
    id: string;
    baglogCount: number;
    baglogType?: string;
    daysElapsed: number;
    startedAt?: string;
  };
  raw?: Record<string, any>;
  performance?: {
    totalLatencyMs: number;
    inferenceLatencyMs: number;
  };
};

/**
 * POST /api/inference/predict
 *
 * Backend reads only { deviceId } from body.
 * baglogCount is taken from the active cycle automatically.
 */
export async function predict(options?: {
  deviceId?: string;
  signal?: AbortSignal;
}): Promise<PredictResponse> {
  const { signal, ...body } = options ?? {};
  return apiRequest<PredictResponse>("/api/inference/predict", {
    method: "POST",
    body,
    signal,
  });
}

export async function computeFeatures(params?: {
  deviceId?: string;
  windowType?: "hourly" | "daily";
  baglogCount?: number;
}): Promise<unknown> {
  return apiRequest("/api/inference/compute-features", {
    method: "POST",
    body: params ?? {},
  });
}

export async function getFeatureSummary(params?: {
  hoursBack?: number;
}): Promise<unknown> {
  return apiRequest("/api/inference/features/summary", {
    query: { hoursBack: params?.hoursBack ?? 24 },
  });
}

export async function getInferenceHealth(): Promise<unknown> {
  return apiRequest("/api/inference/health", { auth: false });
}
