import { apiRequest } from "./api";

export type Device = {
  id?: string;
  deviceCode: string;
  name?: string | null;
  isRegistered?: boolean;
  ownerId?: string;
  connectedAt?: number | string | null;
  createdAt?: any;
  owner?: any;
};

export type DeviceStatus = {
  exists: boolean;
  hasOwner: boolean;
  device?: Device;
  [k: string]: unknown;
};

export type MyDevicesResponse = {
  message: string;
  count: number;
  devices: Device[];
};

export async function getMyDevices(): Promise<Device[]> {
  const data = await apiRequest<MyDevicesResponse>("/api/device/my-devices");
  return data.devices ?? [];
}

export async function createDevice(params: {
  deviceCode: string;
  name?: string;
}): Promise<Device> {
  const data = await apiRequest<{ message: string; device: Device }>(
    "/api/device/create",
    {
      method: "POST",
      // backend currently marks this as public (admin/system) endpoint
      auth: false,
      body: params,
    },
  );
  return data.device;
}

export async function checkDeviceStatus(
  deviceCode: string,
): Promise<DeviceStatus> {
  const data = await apiRequest<{ message: string; status: DeviceStatus }>(
    `/api/device/status/${encodeURIComponent(deviceCode)}`,
    { auth: false },
  );
  return data.status;
}

export async function registerDevice(params: {
  deviceCode: string;
  pin: string | number;
}): Promise<{
  device: Device;
  apiKey?: {
    apiKey: string;
    keyId: string;
    keyName?: string;
    warning?: string;
  } | null;
}> {
  const data = await apiRequest<{
    message: string;
    device: Device;
    apiKey?: {
      apiKey: string;
      keyId: string;
      keyName?: string;
      warning?: string;
    } | null;
  }>("/api/device/register", {
    method: "POST",
    body: { deviceCode: params.deviceCode, pin: String(params.pin) },
  });
  return { device: data.device, apiKey: (data as any).apiKey ?? null };
}

export async function connectDevice(params: {
  deviceCode: string;
  pin: string | number;
}): Promise<Device> {
  const data = await apiRequest<{ message: string; device: Device }>(
    "/api/device/connect",
    {
      method: "POST",
      body: { deviceCode: params.deviceCode, pin: String(params.pin) },
    },
  );
  return data.device;
}

export async function forgetDevice(params: {
  deviceCode: string;
  pin: string | number;
}): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/device/forget", {
    method: "POST",
    body: { deviceCode: params.deviceCode, pin: String(params.pin) },
  });
}

export async function changeDevicePin(params: {
  deviceCode: string;
  oldPin: string | number;
  newPin: string | number;
}): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/device/change-pin", {
    method: "POST",
    body: {
      deviceCode: params.deviceCode,
      oldPin: String(params.oldPin),
      newPin: String(params.newPin),
    },
  });
}

export async function updateDeviceName(params: {
  deviceCode: string;
  name: string;
}): Promise<Device> {
  const data = await apiRequest<{ message: string; device: Device }>(
    "/api/device/update-name",
    {
      method: "PUT",
      body: params,
    },
  );
  return data.device;
}

export async function getDeviceDetails(deviceCode: string): Promise<Device> {
  const data = await apiRequest<{ message: string; device: Device }>(
    `/api/device/${encodeURIComponent(deviceCode)}`,
  );
  return data.device;
}

export type ApiKeyItem = {
  id: string;
  keyName?: string;
  createdAt?: any;
  lastUsedAt?: any;
  revokedAt?: any;
  isActive?: boolean;
  [k: string]: unknown;
};

export async function generateDeviceApiKey(params: {
  deviceCode: string;
  keyName?: string;
}): Promise<{ apiKey: string; keyId: string }> {
  const data = await apiRequest<{
    message: string;
    data: {
      apiKey: string;
      keyId: string;
      keyName?: string;
      deviceCode: string;
    };
  }>("/api/device/api-key/generate", {
    method: "POST",
    body: params,
  });

  return { apiKey: data.data.apiKey, keyId: data.data.keyId };
}

export async function getDeviceApiKeys(
  deviceCode: string,
): Promise<ApiKeyItem[]> {
  const data = await apiRequest<{
    message: string;
    deviceCode: string;
    keys: ApiKeyItem[];
  }>(`/api/device/api-key/${encodeURIComponent(deviceCode)}`);
  return data.keys ?? [];
}

export async function revokeDeviceApiKey(
  deviceCode: string,
  keyId: string,
): Promise<{ message: string; keyId: string }> {
  return apiRequest<{ message: string; keyId: string }>(
    `/api/device/api-key/${encodeURIComponent(deviceCode)}/${encodeURIComponent(keyId)}`,
    { method: "DELETE" },
  );
}
