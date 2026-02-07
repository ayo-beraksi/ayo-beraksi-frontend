import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";
import {
    getInferenceHistory,
    type InferenceHistoryItem,
} from "@/services/inference";
import {
    getLocalLogs,
    type LocalTemperatureEntry,
} from "@/services/local-temperature-log";
import {
    getTemperatureLogs,
    type TemperatureLog,
} from "@/services/temperature";

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "ai", label: "AI" },
  { key: "sensor", label: "Sensor" },
  { key: "kontrol", label: "Kontrol" },
] as const;

type FilterType = (typeof FILTERS)[number]["key"];

type LogItem = {
  id: string;
  type: "ai" | "sensor" | "kontrol";
  title: string;
  description: string;
  time: string;
  subtitle: string;
};

/* ── helpers ─────────────────────────────────────────────── */

function formatDate(raw: any): { full: string; time: string } {
  const d = raw ? new Date(raw) : null;
  if (!d || isNaN(d.getTime())) return { full: "-", time: "-" };

  const day = d.getDate().toString().padStart(2, "0");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return {
    full: `${day} ${month} ${year}, ${hh}:${mm}`,
    time: `${hh}:${mm}`,
  };
}

function mapTempLog(log: TemperatureLog, idx: number): LogItem {
  const { full, time } = formatDate(log.createdAt ?? log.timestamp);
  return {
    id: log.id ?? `temp-${idx}`,
    type: "sensor",
    title: "Data sensor tercatat",
    description: `Suhu: ${log.temperature}°C, Kelembapan: ${log.humidity}%`,
    subtitle: full,
    time,
  };
}

function mapInferenceLog(item: InferenceHistoryItem, idx: number): LogItem {
  const { full, time } = formatDate(item.createdAt);
  const pred = item.prediction;
  let desc = "Prediksi AI dibuat";
  if (pred) {
    const harvestDate =
      pred.predicted_harvest_date ?? pred.predictedHarvestDate ?? "";
    const accuracy = pred.accuracy ?? pred.confidence ?? "";
    const parts: string[] = [];
    if (harvestDate) parts.push(`Tgl Panen: ${harvestDate}`);
    if (accuracy) parts.push(`Akurasi: ${Number(accuracy).toFixed(1)}%`);
    if (parts.length) desc = parts.join(", ");
  }
  return {
    id: item.id ?? `inf-${idx}`,
    type: "ai",
    title: "Prediksi AI dibuat",
    description: desc,
    subtitle: full,
    time,
  };
}

function mapLocalLog(entry: LocalTemperatureEntry): LogItem {
  const { full, time } = formatDate(entry.timestamp);
  return {
    id: entry.id,
    type: "sensor",
    title: "Data sensor tercatat",
    description: `Suhu: ${entry.temperature}°C, Kelembapan: ${entry.humidity}%`,
    subtitle: full,
    time,
  };
}

/** Parse the formatted subtitle date string back to epoch ms. */
function parseSubtitleDate(subtitle: string): number {
  if (!subtitle || subtitle === "-") return 0;
  // Format: "06 Feb 2026, 14:30"
  const MONTHS: Record<string, number> = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    Mei: 4,
    Jun: 5,
    Jul: 6,
    Agu: 7,
    Sep: 8,
    Okt: 9,
    Nov: 10,
    Des: 11,
  };
  const m = subtitle.match(/(\d{2})\s+(\w{3})\s+(\d{4}),?\s*(\d{2}):(\d{2})/);
  if (!m) return 0;
  const [, day, mon, year, hh, mm] = m;
  return new Date(+year, MONTHS[mon] ?? 0, +day, +hh, +mm).getTime();
}

/**
 * Remove near-duplicate sensor log entries (within 30 s of each other
 * with the same temperature & humidity). Keeps the first occurrence.
 */
function deduplicateSensorLogs(items: LogItem[]): LogItem[] {
  // Sort newest-first before dedup so we keep the freshest entry
  const sorted = [...items].sort(
    (a, b) => parseSubtitleDate(b.subtitle) - parseSubtitleDate(a.subtitle),
  );
  const seen: string[] = [];
  return sorted.filter((item) => {
    const ts = parseSubtitleDate(item.subtitle);
    const bucket = Math.floor(ts / 30_000); // 30-second window
    const key = `${bucket}_${item.description}`;
    if (seen.includes(key)) return false;
    seen.push(key);
    return true;
  });
}

const HistoryDetailScreen: React.FC = () => {
  const router = useRouter();
  const { deviceId } = useLocalSearchParams<{ deviceId?: string }>();
  const [activeFilter, setActiveFilter] = useState<FilterType>("semua");
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      const [tempLogs, infHistory, localLogs] = await Promise.all([
        getTemperatureLogs(100).catch(() => [] as TemperatureLog[]),
        getInferenceHistory(100).catch(() => [] as InferenceHistoryItem[]),
        getLocalLogs(),
      ]);

      const sensorItems = tempLogs.map(mapTempLog);
      const aiItems = infHistory.map(mapInferenceLog);
      const localItems = localLogs.map(mapLocalLog);

      // Merge backend sensor + local sensor, deduplicate by close timestamps
      const allSensor = deduplicateSensorLogs([...sensorItems, ...localItems]);
      const merged = [...allSensor, ...aiItems].sort((a, b) => {
        const da = parseSubtitleDate(a.subtitle);
        const db = parseSubtitleDate(b.subtitle);
        return db - da;
      });

      setLogs(merged);
    } catch (err) {
      console.warn("Failed to fetch logs", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = useMemo(() => {
    if (activeFilter === "semua") return logs;
    return logs.filter((log) => log.type === activeFilter);
  }, [activeFilter, logs]);

  const renderFilterChip = (key: FilterType, label: string) => {
    const isActive = activeFilter === key;

    return (
      <Pressable
        key={key}
        onPress={() => setActiveFilter(key)}
        className={`mr-2 rounded-full px-3 py-1 border ${
          isActive
            ? "border-[#00BF63] bg-[#E6FAF1]"
            : "border-[#E5E7EB] bg-white"
        }`}
      >
        <Text
          className={`text-[11px] font-medium ${
            isActive ? "text-[#00BF63]" : "text-[#6B7280]"
          }`}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  const showEmptyState = !loading && filteredLogs.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-5 pb-6">
        {/* Header */}
        <View className="mb-3 mt-3 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6]"
          >
            <Ionicons name="chevron-back" size={18} color="#111827" />
          </Pressable>
          <View>
            <Text className="text-sm font-semibold text-black">
              Riwayat Log
            </Text>
            <Text className="text-[11px] text-[#6B7280]">
              {deviceId ?? "Perangkat"}
            </Text>
          </View>
        </View>

        {/* Filter chips */}
        <View className="mb-3 flex-row items-center">
          {FILTERS.map((f) => renderFilterChip(f.key, f.label))}
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {loading ? (
            <View className="mt-16 items-center">
              <ActivityIndicator size="large" color="#00BF63" />
              <Text className="mt-3 text-[11px] text-[#6B7280]">
                Memuat riwayat…
              </Text>
            </View>
          ) : showEmptyState ? (
            <View className="mt-16 items-center">
              <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-[#E6FAF1]">
                <Ionicons name="funnel-outline" size={28} color="#00BF63" />
              </View>
              <Text className="mb-1 text-sm font-semibold text-black">
                Tidak Ada Log
              </Text>
              <Text className="text-center text-[11px] text-[#6B7280]">
                Belum ada log
                {activeFilter !== "semua"
                  ? ` dengan kategori "${activeFilter}"`
                  : ""}
                .
              </Text>
            </View>
          ) : (
            filteredLogs.map((log) => {
              const isAI = log.type === "ai";
              const isSensor = log.type === "sensor";

              const accentColor = isAI
                ? "#7C3AED"
                : isSensor
                  ? "#0284C7"
                  : "#00BF63";
              const chipBg = isAI
                ? "#F3E8FF"
                : isSensor
                  ? "#E0F2FE"
                  : "#DCFCE7";

              return (
                <View
                  key={log.id}
                  className="mb-3 flex-row items-center rounded-2xl bg-white p-3 shadow-sm"
                >
                  <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6]">
                    <Ionicons
                      name="time-outline"
                      size={18}
                      color={accentColor}
                    />
                  </View>

                  <View className="flex-1">
                    <View className="mb-1 flex-row items-center justify-between">
                      <Text className="text-[12px] font-semibold text-black">
                        {log.title}
                      </Text>
                      <Text className="text-[11px] text-[#9CA3AF]">
                        {log.time}
                      </Text>
                    </View>

                    <Text className="text-[11px] text-[#6B7280]">
                      {log.description}
                    </Text>

                    <View className="mt-2 flex-row items-center justify-between">
                      <Text className="text-[10px] text-[#9CA3AF]">
                        {log.subtitle}
                      </Text>

                      <View
                        className="rounded-full px-2 py-1"
                        style={{ backgroundColor: chipBg }}
                      >
                        <Text
                          className="text-[10px] font-medium"
                          style={{ color: accentColor }}
                        >
                          {isAI ? "AI" : isSensor ? "Sensor" : "Kontrol"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>

      <BottomNav active="history" />
    </SafeAreaView>
  );
};

export default HistoryDetailScreen;
