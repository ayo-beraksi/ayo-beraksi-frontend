import React from "react";
import { AppState } from "react-native";

import { saveReading } from "@/services/local-temperature-log";
import * as temperatureService from "@/services/temperature";

export function useRealtimeTemperature(options?: { intervalMs?: number }) {
  const intervalMs = options?.intervalMs ?? 3000;

  const [data, setData] =
    React.useState<temperatureService.RealtimeTemperature>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    const tick = async () => {
      try {
        const next = await temperatureService.getRealtimeTemperature();
        if (!cancelled) {
          setData(next);
          setError(null);

          // Persist to local log (throttled internally)
          if (
            next &&
            typeof (next as any).temperature === "number" &&
            typeof (next as any).humidity === "number"
          ) {
            saveReading(
              (next as any).temperature,
              (next as any).humidity,
            ).catch(() => {});
          }
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Gagal memuat data realtime",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    const start = () => {
      if (timer) return;
      tick();
      timer = setInterval(tick, intervalMs);
    };

    const stop = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    };

    start();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") start();
      else stop();
    });

    return () => {
      cancelled = true;
      stop();
      sub.remove();
    };
  }, [intervalMs]);

  return { data, isLoading, error };
}
