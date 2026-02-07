import { Platform } from "react-native";

import { getAccessToken, getRefreshToken, setSession } from "./token-store";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

type Json =
  | Record<string, unknown>
  | unknown[]
  | string
  | number
  | boolean
  | null;

function getBaseUrl(): string {
  // Use Expo public env var when available.
  const raw = process.env.EXPO_PUBLIC_API_BASE_URL;

  // Reasonable dev defaults:
  // - Android emulator: host machine is reachable via 10.0.2.2
  // - iOS simulator / web / node: localhost works
  const fallback =
    Platform.OS === "android"
      ? "https://mogi-backend-firebase.vercel.app"
      : "https://mogi-backend-firebase.vercel.app";

  return (raw && raw.trim().length > 0 ? raw.trim() : fallback).replace(
    /\/$/,
    "",
  );
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | null | undefined>,
): string {
  const base = getBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as Json;
  } catch {
    return text;
  }
}

async function refreshIfPossible(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(buildUrl("/api/auth/refresh"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  const data = await parseJsonSafe(res);

  if (!res.ok) return null;
  if (!data || typeof data !== "object") return null;

  const accessToken = (data as any).accessToken as string | undefined;
  const newRefreshToken = (data as any).refreshToken as string | undefined;
  const expiresAt = (data as any).expiresAt as number | undefined;

  if (!accessToken || !newRefreshToken) return null;

  await setSession({ accessToken, refreshToken: newRefreshToken, expiresAt });
  return accessToken;
}

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", headers, query, body, auth = true, signal } = options;

  const url = buildUrl(path, query);
  const init: RequestInit = {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : null),
      ...headers,
    },
    signal,
  };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  if (auth) {
    const accessToken = await getAccessToken();
    if (accessToken) {
      (init.headers as Record<string, string>)["Authorization"] =
        `Bearer ${accessToken}`;
    }
  }

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    // This typically happens when base URL is wrong/unreachable (e.g. using localhost on a physical device).
    const message =
      err instanceof Error
        ? `Network request failed (${err.message})`
        : "Network request failed";
    throw new ApiError(message, 0, { url });
  }
  if (res.status === 401 && auth) {
    const newAccessToken = await refreshIfPossible();
    if (newAccessToken) {
      (init.headers as Record<string, string>)["Authorization"] =
        `Bearer ${newAccessToken}`;
      try {
        res = await fetch(url, init);
      } catch (err) {
        const message =
          err instanceof Error
            ? `Network request failed (${err.message})`
            : "Network request failed";
        throw new ApiError(message, 0, { url });
      }
    }
  }

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    const message =
      (data &&
        typeof data === "object" &&
        (data as any).error &&
        String((data as any).error)) ||
      `Request failed: ${res.status}`;
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

export function getApiBaseUrl(): string {
  return getBaseUrl();
}
