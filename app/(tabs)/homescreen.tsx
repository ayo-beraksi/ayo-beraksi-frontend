import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";
import { useRealtimeTemperature } from "@/hooks/use-realtime-temperature";
import * as cycleService from "@/services/cycle";
import * as deviceService from "@/services/device";
import * as inferenceService from "@/services/inference";
import { useAuth } from "@/state/auth";

// ─── Helpers ─────────────────────────────────────────────────────────

/** Derive mushroom growth phase from days elapsed */
function getPhaseFromDays(days: number): {
  label: string;
  color: string;
  bg: string;
} {
  if (days <= 14)
    return { label: "Inokulasi", color: "#7C3AED", bg: "#F3E8FF" };
  if (days <= 30) return { label: "Inkubasi", color: "#0284C7", bg: "#E7F5FF" };
  if (days <= 45) return { label: "Fruiting", color: "#D97706", bg: "#FEF3C7" };
  return { label: "Siap Panen", color: "#16A34A", bg: "#DCFCE7" };
}

/** Format a greeting based on hour */
function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 11) return "Selamat pagi!";
  if (h < 15) return "Selamat siang!";
  if (h < 18) return "Selamat sore!";
  return "Selamat malam!";
}

export default function HomeScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [devices, setDevices] = React.useState<deviceService.Device[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // ─── Dynamic data ──────────────────────────────────────────────────
  const [cycle, setCycle] = React.useState<cycleService.Cycle | null>(null);
  const [cycleStats, setCycleStats] =
    React.useState<cycleService.CycleStatistics | null>(null);
  const [prediksi, setPrediksi] = React.useState<Record<string, any> | null>(
    null,
  );
  const [predLoading, setPredLoading] = React.useState(false);

  const { data: realtime, isLoading: isRealtimeLoading } =
    useRealtimeTemperature({
      intervalMs: 3000,
    });

  // Fetch devices
  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const myDevices = await deviceService.getMyDevices();
        if (!cancelled) setDevices(myDevices);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch current cycle + prediction
  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      // Fetch current cycle
      try {
        const res = await cycleService.getCurrentCycle();
        if (!cancelled && res.hasActiveCycle && res.cycle) {
          setCycle(res.cycle);
          setCycleStats(res.statistics ?? null);
        }
      } catch {
        // no active cycle
      }

      // Fetch prediction (silently)
      setPredLoading(true);
      try {
        const res = await inferenceService.predict();
        if (!cancelled) {
          setPrediksi(res.prediksi ?? null);
        }
      } catch (e: any) {
        // Try to extract fallback prediction from error (503 circuit-breaker)
        try {
          const apiData = e?.data as any;
          if (!cancelled && apiData?.prediksi) {
            setPrediksi(apiData.prediksi);
          }
        } catch {
          /* ignore */
        }
      } finally {
        if (!cancelled) setPredLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Derived values ────────────────────────────────────────────────
  const primaryDevice = devices[0];
  const deviceName =
    primaryDevice?.name ?? primaryDevice?.deviceCode ?? "Perangkat";
  const displayName = session?.user?.name ?? session?.user?.email ?? "";

  const temperatureText =
    realtime && typeof (realtime as any).temperature === "number"
      ? `${(realtime as any).temperature}°C`
      : "-";
  const humidityText =
    realtime && typeof (realtime as any).humidity === "number"
      ? `${(realtime as any).humidity}%`
      : "-";

  const lastUpdatedText = (() => {
    const ts = realtime && (realtime as any).timestamp;
    if (!ts) return "Belum ada data";
    const d = typeof ts === "number" ? new Date(ts) : new Date(String(ts));
    if (Number.isNaN(d.getTime())) return "Belum ada data";
    return `Terakhir diperbarui ${d.toLocaleString()}`;
  })();

  // Harvest prediction
  const panen = prediksi?.prediksiPanen;
  const hariLagi = typeof panen?.hariLagi === "number" ? panen.hariLagi : null;
  const tanggalPanen =
    typeof panen?.tanggalPanen === "string" ? panen.tanggalPanen : null;

  // Cycle info
  const daysElapsed = cycle?.daysElapsed ?? null;
  const baglogType = cycle?.baglogType ?? "Jamur Tiram";
  const phase = daysElapsed != null ? getPhaseFromDays(daysElapsed) : null;
  const hasActiveCycle = cycle != null;

  // Condition from prediction
  const anomali = prediksi?.anomali;
  const isAnomalous = anomali?.terdeteksi === true;
  const risikoGagal = prediksi?.risikoGagal;
  const riskLevel =
    typeof risikoGagal?.level === "string" ? risikoGagal.level : null;

  // Determine condition badge
  const conditionBadge = (() => {
    if (!prediksi)
      return {
        label: "Memuat...",
        icon: "ellipsis-horizontal" as const,
        color: "#6B7280",
        bg: "#F3F4F6",
        border: "#E5E7EB",
      };
    if (isAnomalous)
      return {
        label: "Anomali Terdeteksi",
        icon: "warning" as const,
        color: "#92400E",
        bg: "#FEF3C7",
        border: "#FCD34D",
      };
    if (riskLevel === "tinggi" || riskLevel === "high")
      return {
        label: "Risiko Tinggi",
        icon: "alert-circle" as const,
        color: "#991B1B",
        bg: "#FEE2E2",
        border: "#FCA5A5",
      };
    if (riskLevel === "sedang" || riskLevel === "medium")
      return {
        label: "Perlu Perhatian",
        icon: "information-circle" as const,
        color: "#92400E",
        bg: "#FEF3C7",
        border: "#FCD34D",
      };
    return {
      label: "Kondisi Optimal",
      icon: "checkmark" as const,
      color: "#166534",
      bg: "#ECFDF3",
      border: "#22C55E",
    };
  })();

  return (
    <SafeAreaView className="flex-1 bg-[#F5F6FA]">
      <View className="flex-1 px-5 pb-6">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header user */}
          <View className="mb-4 mt-1 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-[#E4F6EC]">
                <Text className="text-sm font-semibold text-primary-green">
                  {(displayName || "U").slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View className="ml-3">
                <Text className="text-xs text-secondary">{getGreeting()}</Text>
                <Text className="text-base font-semibold text-black">
                  {displayName || "Pengguna"}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                <Ionicons
                  name="notifications-outline"
                  size={18}
                  color="#111827"
                />
              </View>
              <Pressable
                onPress={() => router.push("/(bluetooth)" as never)}
                className="h-9 w-9 items-center justify-center rounded-full bg-[#00BF63] shadow-sm"
                accessibilityRole="button"
                accessibilityLabel="Hubungkan perangkat"
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {/* Status pertumbuhan card */}
          <Pressable
            onPress={() => router.push("/(tabs)/prediction" as never)}
            className="mb-4 rounded-3xl bg-[#D8F9E7] p-4"
          >
            <View className="mb-2 flex-row items-center justify-between">
              <View className="rounded-full bg-[#BDF1D6] px-3 py-1">
                <Text className="text-[11px] font-medium text-primary-green">
                  {hasActiveCycle ? "Status Pertumbuhan" : "Belum Ada Siklus"}
                </Text>
              </View>
              {hariLagi != null && (
                <View className="rounded-full bg-[#BDF1D6] px-2 py-1">
                  <Text className="text-[11px] text-primary-green">
                    {hariLagi > 0 ? `${hariLagi} Hari lagi` : "Siap panen!"}
                  </Text>
                </View>
              )}
              {predLoading && hariLagi == null && (
                <ActivityIndicator size="small" color="#00BF63" />
              )}
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-4">
                <Text className="text-base font-semibold text-[#064E3B]">
                  Perkiraan Waktu Panen
                </Text>
                <Text className="mt-2 text-[11px] text-[#047857]">
                  {tanggalPanen
                    ? `Target panen: ${tanggalPanen}`
                    : hasActiveCycle
                      ? `Hari ke-${daysElapsed ?? 0} dari siklus berjalan`
                      : "Mulai siklus baru untuk melihat prediksi panen."}
                </Text>
              </View>

              <View className="items-center justify-center">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-[#BDF1D6]">
                  <View className="h-16 w-16 items-center justify-center rounded-full bg-white">
                    {hariLagi != null ? (
                      <>
                        <Text className="text-xs text-secondary">
                          Perkiraan
                        </Text>
                        <Text className="text-2xl font-semibold text-primary-green">
                          {hariLagi > 0 ? hariLagi : "✓"}
                        </Text>
                        <Text className="text-[10px] text-secondary">
                          {hariLagi > 0 ? "Hari lagi" : "Panen"}
                        </Text>
                      </>
                    ) : predLoading ? (
                      <ActivityIndicator size="small" color="#00BF63" />
                    ) : (
                      <>
                        <Text className="text-xs text-secondary">Data</Text>
                        <Text className="text-lg font-semibold text-[#9CA3AF]">
                          —
                        </Text>
                        <Text className="text-[10px] text-secondary">
                          Belum ada
                        </Text>
                      </>
                    )}
                  </View>
                </View>
              </View>
            </View>
          </Pressable>

          {/* FungiSense card */}
          <Pressable
            onPress={() => {
              if (primaryDevice) {
                router.push({
                  pathname: "/(tabs)/device-detail",
                  params: {
                    deviceCode: primaryDevice.deviceCode,
                    deviceName: primaryDevice.name ?? primaryDevice.deviceCode,
                  },
                });
              }
            }}
            className="mt-1 rounded-3xl bg-white p-4 shadow-sm"
          >
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="text-[12px] font-semibold text-black">
                  {deviceName}
                </Text>
                <Text className="text-[11px] text-secondary">{baglogType}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            </View>

            <View className="mb-3 flex-row flex-wrap gap-2">
              {hasActiveCycle && (
                <View className="rounded-full bg-[#E7F5FF] px-3 py-1">
                  <Text className="text-[11px] text-[#0284C7]">
                    Siklus Aktif • Hari ke-{daysElapsed ?? 0}
                  </Text>
                </View>
              )}
              {phase && (
                <View
                  className="rounded-full px-3 py-1"
                  style={{ backgroundColor: phase.bg }}
                >
                  <Text className="text-[11px]" style={{ color: phase.color }}>
                    Fase: {phase.label}
                  </Text>
                </View>
              )}
              {!hasActiveCycle && (
                <View className="rounded-full bg-[#F3F4F6] px-3 py-1">
                  <Text className="text-[11px] text-[#6B7280]">
                    Tidak ada siklus aktif
                  </Text>
                </View>
              )}
            </View>

            {/* Metrics grid */}
            <View className="mb-3 flex-row gap-3">
              <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                <Text className="text-[11px] text-secondary">Suhu</Text>
                <Text className="mt-1 text-lg font-semibold text-black">
                  {temperatureText}
                </Text>
                <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                  {isLoading || isRealtimeLoading
                    ? "Memuat..."
                    : lastUpdatedText}
                </Text>
              </View>

              <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                <Text className="text-[11px] text-secondary">Kelembaban</Text>
                <Text className="mt-1 text-lg font-semibold text-black">
                  {humidityText}
                </Text>
                <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                  {isLoading || isRealtimeLoading
                    ? "Memuat..."
                    : lastUpdatedText}
                </Text>
              </View>
            </View>

            {cycleStats?.temperature && cycleStats?.humidity && (
              <View className="mb-3 flex-row gap-3">
                <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                  <Text className="text-[11px] text-secondary">
                    Rata-rata Suhu
                  </Text>
                  <Text className="mt-1 text-sm font-semibold text-black">
                    {cycleStats.temperature.avg.toFixed(1)}°C
                  </Text>
                  <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                    Min {cycleStats.temperature.min.toFixed(1)}° / Max{" "}
                    {cycleStats.temperature.max.toFixed(1)}°
                  </Text>
                </View>

                <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                  <Text className="text-[11px] text-secondary">
                    Rata-rata Lembab
                  </Text>
                  <Text className="mt-1 text-sm font-semibold text-black">
                    {cycleStats.humidity.avg.toFixed(1)}%
                  </Text>
                  <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                    Min {cycleStats.humidity.min.toFixed(1)}% / Max{" "}
                    {cycleStats.humidity.max.toFixed(1)}%
                  </Text>
                </View>
              </View>
            )}

            {/* Condition status */}
            <View
              className="mt-1 rounded-2xl px-4 py-3 flex-row items-center justify-between"
              style={{
                backgroundColor: conditionBadge.bg,
                borderWidth: 1,
                borderColor: conditionBadge.border,
              }}
            >
              <View className="flex-row items-center">
                <View
                  className="mr-2 h-6 w-6 items-center justify-center rounded-full"
                  style={{ backgroundColor: conditionBadge.border }}
                >
                  <Ionicons
                    name={conditionBadge.icon}
                    size={14}
                    color="#FFFFFF"
                  />
                </View>
                <Text
                  className="text-xs font-medium"
                  style={{ color: conditionBadge.color }}
                >
                  {conditionBadge.label}
                </Text>
              </View>
            </View>
          </Pressable>
        </ScrollView>
      </View>

      <BottomNav
        active="home"
        onCenterPress={() => router.push("/(tabs)/prediction" as never)}
      />
    </SafeAreaView>
  );
}
