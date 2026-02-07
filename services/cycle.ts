import { apiRequest } from "./api";

// ─── Types ───────────────────────────────────────────────────────────

export type CycleStatus = "active" | "completed" | "cancelled";

export type Cycle = {
  id: string;
  baglogCount: number;
  baglogType?: string;
  status: CycleStatus;
  startedAt?: string;
  daysElapsed?: number;
  estimatedHarvestDate?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  harvestWeight?: number | null;
  harvestQuality?: string | null;
  cycleDuration?: number | null;
  notes?: string | null;
  deviceId?: string | null;
};

export type CycleStatistics = {
  totalLogs: number;
  message?: string;
  temperature?: {
    avg: number;
    min: number;
    max: number;
    std?: number;
  };
  humidity?: {
    avg: number;
    min: number;
    max: number;
    std?: number;
  };
  warmth?: {
    avg: number;
    min: number;
    max: number;
  } | null;
};

export type CycleHistoryStats = {
  totalCycles?: number;
  activeCycles?: number;
  completedCycles?: number;
  cancelledCycles?: number;
  avgCycleDuration?: number;
  [k: string]: unknown;
};

// ─── Start Cycle ─────────────────────────────────────────────────────

export type StartCycleParams = {
  baglogCount: number;
  baglogType?: string;
  deviceId?: string;
  notes?: string;
  estimatedHarvestDays?: number;
};

export type StartCycleResponse = {
  success: boolean;
  message: string;
  cycle: Cycle;
  tips?: string[];
};

export async function startCycle(
  params: StartCycleParams,
): Promise<StartCycleResponse> {
  return apiRequest<StartCycleResponse>("/api/cycle/start", {
    method: "POST",
    body: params,
  });
}

// ─── Get Current Cycle ───────────────────────────────────────────────

export type CurrentCycleResponse = {
  success: boolean;
  message: string;
  hasActiveCycle: boolean;
  cycle?: Cycle;
  statistics?: CycleStatistics;
  nextStep?: string;
};

export async function getCurrentCycle(): Promise<CurrentCycleResponse> {
  return apiRequest<CurrentCycleResponse>("/api/cycle/current");
}

// ─── End Cycle ───────────────────────────────────────────────────────

export type EndCycleParams = {
  harvestWeight?: number;
  harvestQuality?: string;
  notes?: string;
};

export type EndCycleResponse = {
  success: boolean;
  message: string;
  cycle: Cycle;
  nextStep?: string;
};

export async function endCycle(
  params?: EndCycleParams,
): Promise<EndCycleResponse> {
  return apiRequest<EndCycleResponse>("/api/cycle/end", {
    method: "POST",
    body: params ?? {},
  });
}

// ─── Cancel Cycle ────────────────────────────────────────────────────

export type CancelCycleResponse = {
  success: boolean;
  message: string;
  cycle: Cycle;
  nextStep?: string;
};

export async function cancelCycle(
  reason?: string,
): Promise<CancelCycleResponse> {
  return apiRequest<CancelCycleResponse>("/api/cycle/cancel", {
    method: "POST",
    body: { reason },
  });
}

// ─── Get Cycle History ───────────────────────────────────────────────

export type CycleHistoryResponse = {
  success: boolean;
  message: string;
  statistics?: CycleHistoryStats;
  cycles: Cycle[];
  count: number;
};

export async function getCycleHistory(params?: {
  limit?: number;
  status?: CycleStatus;
}): Promise<CycleHistoryResponse> {
  return apiRequest<CycleHistoryResponse>("/api/cycle/history", {
    query: {
      limit: params?.limit ?? 20,
      status: params?.status,
    },
  });
}

// ─── Get Cycle Detail ────────────────────────────────────────────────

export type CycleDetailResponse = {
  success: boolean;
  message: string;
  cycle: Cycle;
  statistics?: CycleStatistics;
};

export async function getCycleDetail(
  cycleId: string,
): Promise<CycleDetailResponse> {
  return apiRequest<CycleDetailResponse>(
    `/api/cycle/${encodeURIComponent(cycleId)}`,
  );
}
