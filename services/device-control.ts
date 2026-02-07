import { apiRequest } from "./api";

export type DeviceSession = {
  token: string;
  expiresAt: string; // ISO
  expiresIn: number; // seconds
};

export async function authenticateDeviceSession(params: {
  deviceCode: string;
  pin: string | number;
}): Promise<{
  session: DeviceSession;
  device: { id: string; deviceCode: string; name?: string | null };
}> {
  return apiRequest<{
    message: string;
    session: DeviceSession;
    device: { id: string; deviceCode: string; name?: string | null };
  }>("/api/device/auth", {
    method: "POST",
    body: { deviceCode: params.deviceCode, pin: String(params.pin) },
  });
}

export async function checkSessionStatus(sessionToken: string): Promise<{
  valid: boolean;
  remainingTime?: number;
  expiresAt?: string;
  deviceCode?: string;
  message?: string;
}> {
  return apiRequest("/api/device/session/status", {
    method: "GET",
    headers: { "X-Device-Session": sessionToken },
  });
}

export async function extendSession(
  sessionToken: string,
): Promise<{ session: DeviceSession }> {
  return apiRequest<{ message: string; session: DeviceSession }>(
    "/api/device/session/extend",
    {
      method: "POST",
      headers: { "X-Device-Session": sessionToken },
      body: { sessionToken },
    },
  );
}

export async function logoutSession(
  sessionToken: string,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/device/session/logout", {
    method: "POST",
    headers: { "X-Device-Session": sessionToken },
    body: { sessionToken },
  });
}

export type ControlPayload = {
  targetTemperature?: number;
  targetHumidity?: number;
  fanSpeed?: number;
  heaterOn?: boolean;
  action?: string;
};

export async function sendControlData(params: {
  sessionToken: string;
  deviceCode: string;
  payload: ControlPayload;
}): Promise<unknown> {
  // Note: backend validates ownership from session+device, and expects X-Device-Session header.
  return apiRequest("/api/device/control", {
    method: "POST",
    headers: { "X-Device-Session": params.sessionToken },
    body: { ...params.payload, deviceCode: params.deviceCode },
  });
}

export async function getDeviceControlStatus(params: {
  sessionToken: string;
  deviceCode: string;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/status`,
    {
      method: "GET",
      headers: { "X-Device-Session": params.sessionToken },
    },
  );
}

export async function startNewCycle(params: {
  sessionToken: string;
  deviceCode: string;
  baglogCount: number;
  baglogType?: string;
  notes?: string;
  estimatedHarvestDays?: number;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/start-cycle`,
    {
      method: "POST",
      headers: { "X-Device-Session": params.sessionToken },
      body: {
        baglogCount: params.baglogCount,
        baglogType: params.baglogType,
        notes: params.notes,
        estimatedHarvestDays: params.estimatedHarvestDays,
      },
    },
  );
}

export async function getCurrentCycle(params: {
  sessionToken: string;
  deviceCode: string;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/cycle`,
    {
      method: "GET",
      headers: { "X-Device-Session": params.sessionToken },
    },
  );
}

export async function markHarvestComplete(params: {
  sessionToken: string;
  deviceCode: string;
  harvestWeight?: number;
  harvestQuality?: string;
  notes?: string;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/harvest`,
    {
      method: "POST",
      headers: { "X-Device-Session": params.sessionToken },
      body: {
        harvestWeight: params.harvestWeight,
        harvestQuality: params.harvestQuality,
        notes: params.notes,
      },
    },
  );
}

export async function cancelCurrentCycle(params: {
  sessionToken: string;
  deviceCode: string;
  reason?: string;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/cycle/cancel`,
    {
      method: "POST",
      headers: { "X-Device-Session": params.sessionToken },
      body: { reason: params.reason },
    },
  );
}

export async function getHarvestHistory(params: {
  sessionToken: string;
  deviceCode: string;
  limit?: number;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/harvest-history`,
    {
      method: "GET",
      headers: { "X-Device-Session": params.sessionToken },
      query: { limit: params.limit ?? 20 },
    },
  );
}

export async function getCycleHistory(params: {
  sessionToken: string;
  deviceCode: string;
  limit?: number;
  status?: "active" | "completed" | "cancelled";
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/cycles`,
    {
      method: "GET",
      headers: { "X-Device-Session": params.sessionToken },
      query: { limit: params.limit ?? 20, status: params.status },
    },
  );
}

export async function getCycleDetail(params: {
  sessionToken: string;
  deviceCode: string;
  cycleId: string;
}): Promise<unknown> {
  return apiRequest(
    `/api/device/control/${encodeURIComponent(params.deviceCode)}/cycle/${encodeURIComponent(params.cycleId)}`,
    {
      method: "GET",
      headers: { "X-Device-Session": params.sessionToken },
    },
  );
}
