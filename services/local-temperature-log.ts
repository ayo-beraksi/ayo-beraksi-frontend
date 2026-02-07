import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "temperature_logs";
const MAX_ENTRIES = 500;
/** Minimum gap between two saved entries (ms). */
const MIN_SAVE_INTERVAL_MS = 60_000; // 1 minute

export type LocalTemperatureEntry = {
  id: string;
  temperature: number;
  humidity: number;
  timestamp: number; // epoch ms
};

let lastSavedAt = 0;

/**
 * Append a temperature reading to local storage.
 * De-duplicates: skips if the last save was less than MIN_SAVE_INTERVAL_MS ago.
 */
export async function saveReading(
  temperature: number,
  humidity: number,
): Promise<void> {
  const now = Date.now();
  if (now - lastSavedAt < MIN_SAVE_INTERVAL_MS) return; // throttle

  try {
    const existing = await getLocalLogs();

    const entry: LocalTemperatureEntry = {
      id: `local-${now}`,
      temperature,
      humidity,
      timestamp: now,
    };

    // Prepend (newest first) and cap at MAX_ENTRIES
    const updated = [entry, ...existing].slice(0, MAX_ENTRIES);

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    lastSavedAt = now;
  } catch (err) {
    console.warn("Failed to save local temperature log", err);
  }
}

/**
 * Read all locally stored temperature logs (newest first).
 */
export async function getLocalLogs(): Promise<LocalTemperatureEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LocalTemperatureEntry[];
  } catch {
    return [];
  }
}

/**
 * Clear all locally stored temperature logs.
 */
export async function clearLocalLogs(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
