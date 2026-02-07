import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";
import { useRealtimeTemperature } from "@/hooks/use-realtime-temperature";
import * as cycleService from "@/services/cycle";

type TabKey = "active" | "history";

export default function DeviceDetailScreen() {
  const router = useRouter();
  const { deviceCode, deviceName } = useLocalSearchParams<{
    deviceCode?: string;
    deviceName?: string;
  }>();

  const [tab, setTab] = React.useState<TabKey>("active");
  const [isLoading, setIsLoading] = React.useState(true);
  const [currentCycle, setCurrentCycle] =
    React.useState<cycleService.CurrentCycleResponse | null>(null);
  const [history, setHistory] =
    React.useState<cycleService.CycleHistoryResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Start-cycle modal
  const [showStartModal, setShowStartModal] = React.useState(false);
  const [baglogCount, setBaglogCount] = React.useState("");
  const [baglogType, setBaglogType] = React.useState("jamur_tiram");
  const [notes, setNotes] = React.useState("");
  const [estimatedDays, setEstimatedDays] = React.useState("35");
  const [isStarting, setIsStarting] = React.useState(false);

  // End-cycle modal
  const [showEndModal, setShowEndModal] = React.useState(false);
  const [harvestWeight, setHarvestWeight] = React.useState("");
  const [harvestQuality, setHarvestQuality] = React.useState("baik");
  const [harvestNotes, setHarvestNotes] = React.useState("");
  const [isEnding, setIsEnding] = React.useState(false);

  // Cancel modal
  const [showCancelModal, setShowCancelModal] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState("");
  const [isCancelling, setIsCancelling] = React.useState(false);

  const label = deviceName ?? deviceCode ?? "Perangkat";

  // ─── Realtime sensor data (same hook as homescreen) ─────────
  const { data: realtime, isLoading: isRealtimeLoading } =
    useRealtimeTemperature({ intervalMs: 3000 });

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
    return `Terakhir diperbarui ${d.toLocaleString("id-ID")}`;
  })();

  // ─── Load data ──────────────────────────────────────────────
  const loadCurrentCycle = React.useCallback(async () => {
    try {
      setError(null);
      const res = await cycleService.getCurrentCycle();
      setCurrentCycle(res);
    } catch (e: any) {
      setError(e?.message ?? "Gagal memuat data siklus");
    }
  }, []);

  const loadHistory = React.useCallback(async () => {
    try {
      const res = await cycleService.getCycleHistory({ limit: 20 });
      setHistory(res);
    } catch (_) {
      /* silent */
    }
  }, []);

  const loadAll = React.useCallback(async () => {
    setIsLoading(true);
    await Promise.all([loadCurrentCycle(), loadHistory()]);
    setIsLoading(false);
  }, [loadCurrentCycle, loadHistory]);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ─── Actions ────────────────────────────────────────────────
  const handleStartCycle = async () => {
    const count = parseInt(baglogCount);
    if (!count || count < 1) {
      Alert.alert("Error", "Jumlah baglog harus diisi (minimal 1)");
      return;
    }
    setIsStarting(true);
    try {
      await cycleService.startCycle({
        baglogCount: count,
        baglogType: baglogType || undefined,
        deviceId: deviceCode || undefined,
        notes: notes || undefined,
        estimatedHarvestDays: parseInt(estimatedDays) || undefined,
      });
      setShowStartModal(false);
      setBaglogCount("");
      setNotes("");
      await loadAll();
    } catch (e: any) {
      const msg =
        (e?.data as any)?.error ?? e?.message ?? "Gagal memulai siklus";
      Alert.alert("Gagal", msg);
    } finally {
      setIsStarting(false);
    }
  };

  const handleEndCycle = async () => {
    setIsEnding(true);
    try {
      await cycleService.endCycle({
        harvestWeight: parseFloat(harvestWeight) || undefined,
        harvestQuality: harvestQuality || undefined,
        notes: harvestNotes || undefined,
      });
      setShowEndModal(false);
      setHarvestWeight("");
      setHarvestNotes("");
      await loadAll();
      Alert.alert("Berhasil", "Siklus selesai! Panen berhasil ditandai.");
    } catch (e: any) {
      const msg =
        (e?.data as any)?.error ?? e?.message ?? "Gagal menyelesaikan siklus";
      Alert.alert("Gagal", msg);
    } finally {
      setIsEnding(false);
    }
  };

  const handleCancelCycle = async () => {
    setIsCancelling(true);
    try {
      await cycleService.cancelCycle(cancelReason || undefined);
      setShowCancelModal(false);
      setCancelReason("");
      await loadAll();
      Alert.alert("Berhasil", "Siklus berhasil dibatalkan.");
    } catch (e: any) {
      const msg =
        (e?.data as any)?.error ?? e?.message ?? "Gagal membatalkan siklus";
      Alert.alert("Gagal", msg);
    } finally {
      setIsCancelling(false);
    }
  };

  // ─── Helpers ────────────────────────────────────────────────
  const cycle = currentCycle?.cycle;
  const stats = currentCycle?.statistics;
  const hasActive = currentCycle?.hasActiveCycle === true;

  const statusColor = (s?: string) => {
    switch (s) {
      case "active":
        return { bg: "bg-[#DCFCE7]", text: "text-[#16A34A]", label: "Aktif" };
      case "completed":
        return {
          bg: "bg-[#E0F2FE]",
          text: "text-[#0284C7]",
          label: "Selesai",
        };
      case "cancelled":
        return {
          bg: "bg-[#FEE2E2]",
          text: "text-[#DC2626]",
          label: "Dibatalkan",
        };
      default:
        return { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: "-" };
    }
  };

  // ─── Render ─────────────────────────────────────────────────
  return (
    <SafeAreaView className="flex-1 bg-[#F5F6FA]">
      <View className="flex-1 px-5 pb-6">
        {/* Header */}
        <View className="mb-3 mt-3 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Pressable
              onPress={() => router.back()}
              className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
            >
              <Ionicons name="chevron-back" size={18} color="#111827" />
            </Pressable>
            <View>
              <Text className="text-sm font-semibold text-black">{label}</Text>
              <Text className="text-[10px] text-[#6B7280]">
                Manajemen Siklus
              </Text>
            </View>
          </View>
          <Pressable
            onPress={loadAll}
            className="h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <Ionicons name="refresh" size={16} color="#6B7280" />
          </Pressable>
        </View>

        {/* Tabs */}
        <View className="mb-3 flex-row rounded-2xl bg-white p-1 shadow-sm">
          {(["active", "history"] as TabKey[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              className={`flex-1 items-center rounded-xl py-2 ${tab === t ? "bg-[#00BF63]" : ""}`}
            >
              <Text
                className={`text-xs font-semibold ${tab === t ? "text-white" : "text-[#6B7280]"}`}
              >
                {t === "active" ? "Siklus Aktif" : "Riwayat Siklus"}
              </Text>
            </Pressable>
          ))}
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View className="mt-20 items-center">
              <ActivityIndicator size="large" color="#00BF63" />
              <Text className="mt-3 text-xs text-[#6B7280]">
                Memuat data...
              </Text>
            </View>
          ) : error ? (
            <View className="mt-20 items-center px-6">
              <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
              <Text className="mt-3 text-center text-sm text-[#DC2626]">
                {error}
              </Text>
              <Pressable
                onPress={loadAll}
                className="mt-4 rounded-full bg-[#00BF63] px-6 py-2"
              >
                <Text className="text-xs font-semibold text-white">
                  Coba Lagi
                </Text>
              </Pressable>
            </View>
          ) : tab === "active" ? (
            // ─── Active Cycle Tab ───────────────────────────
            hasActive && cycle ? (
              <View>
                {/* Cycle info card */}
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center justify-between">
                    <Text className="text-sm font-semibold text-black">
                      Siklus Budidaya
                    </Text>
                    <View
                      className={`rounded-full px-3 py-1 ${statusColor(cycle.status).bg}`}
                    >
                      <Text
                        className={`text-[11px] font-medium ${statusColor(cycle.status).text}`}
                      >
                        {statusColor(cycle.status).label}
                      </Text>
                    </View>
                  </View>

                  <View className="mb-2 flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-[#F0FDF4] p-3">
                      <Text className="text-[10px] text-[#6B7280]">
                        Jumlah Baglog
                      </Text>
                      <Text className="mt-1 text-lg font-bold text-[#166534]">
                        {cycle.baglogCount}
                      </Text>
                    </View>
                    <View className="flex-1 rounded-2xl bg-[#EFF6FF] p-3">
                      <Text className="text-[10px] text-[#6B7280]">
                        Hari Berjalan
                      </Text>
                      <Text className="mt-1 text-lg font-bold text-[#1E40AF]">
                        {cycle.daysElapsed ?? 0}
                      </Text>
                    </View>
                  </View>

                  <View className="mb-2 flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-[#FFF7ED] p-3">
                      <Text className="text-[10px] text-[#6B7280]">
                        Jenis Baglog
                      </Text>
                      <Text className="mt-1 text-xs font-semibold text-[#9A3412]">
                        {cycle.baglogType === "jamur_tiram"
                          ? "Jamur Tiram"
                          : cycle.baglogType === "jamur_kuping"
                            ? "Jamur Kuping"
                            : (cycle.baglogType ?? "-")}
                      </Text>
                    </View>
                    <View className="flex-1 rounded-2xl bg-[#F5F3FF] p-3">
                      <Text className="text-[10px] text-[#6B7280]">
                        Dimulai
                      </Text>
                      <Text className="mt-1 text-xs font-semibold text-[#5B21B6]">
                        {cycle.startedAt
                          ? new Date(cycle.startedAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "-"}
                      </Text>
                    </View>
                  </View>

                  {cycle.estimatedHarvestDate && (
                    <View className="mt-1 rounded-2xl bg-[#D8F9E7] p-3">
                      <Text className="text-[10px] text-[#6B7280]">
                        Estimasi Panen
                      </Text>
                      <Text className="mt-1 text-xs font-semibold text-[#166534]">
                        {new Date(
                          cycle.estimatedHarvestDate,
                        ).toLocaleDateString("id-ID", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </Text>
                    </View>
                  )}

                  {cycle.notes && (
                    <View className="mt-2 rounded-xl bg-[#F9FAFB] p-3">
                      <Text className="text-[10px] text-[#6B7280]">
                        Catatan
                      </Text>
                      <Text className="mt-1 text-xs text-black">
                        {cycle.notes}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Live Sensor Data (realtime from homescreen hook) */}
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center justify-between">
                    <Text className="text-sm font-semibold text-black">
                      Sensor Realtime
                    </Text>
                    <View className="flex-row items-center">
                      <View
                        className={`mr-1.5 h-2 w-2 rounded-full ${
                          isRealtimeLoading
                            ? "bg-[#FBBF24]"
                            : realtime
                              ? "bg-[#22C55E]"
                              : "bg-[#D1D5DB]"
                        }`}
                      />
                      <Text className="text-[10px] text-[#6B7280]">
                        {isRealtimeLoading
                          ? "Memuat..."
                          : realtime
                            ? "Live"
                            : "Offline"}
                      </Text>
                    </View>
                  </View>

                  <View className="mb-2 flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-[#FEF2F2] p-3">
                      <Text className="text-[10px] text-[#991B1B]">Suhu</Text>
                      <Text className="mt-1 text-xl font-bold text-[#991B1B]">
                        {temperatureText}
                      </Text>
                    </View>
                    <View className="flex-1 rounded-2xl bg-[#EFF6FF] p-3">
                      <Text className="text-[10px] text-[#1E3A8A]">
                        Kelembaban
                      </Text>
                      <Text className="mt-1 text-xl font-bold text-[#1E3A8A]">
                        {humidityText}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-[10px] text-[#9CA3AF]">
                    {lastUpdatedText}
                  </Text>
                </View>

                {/* Cycle Statistics (aggregated from backend) */}
                {stats && stats.totalLogs > 0 ? (
                  <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                    <Text className="mb-3 text-sm font-semibold text-black">
                      Statistik Siklus
                    </Text>
                    <Text className="mb-2 text-[10px] text-[#6B7280]">
                      Total data: {stats.totalLogs} log
                    </Text>

                    {stats.temperature && (
                      <View className="mb-2 rounded-2xl bg-[#FEF2F2] p-3">
                        <Text className="text-[10px] font-medium text-[#991B1B]">
                          Suhu (Siklus)
                        </Text>
                        <View className="mt-1 flex-row justify-between">
                          <View className="items-center">
                            <Text className="text-[10px] text-[#6B7280]">
                              Min
                            </Text>
                            <Text className="text-xs font-bold text-black">
                              {stats.temperature.min}°C
                            </Text>
                          </View>
                          <View className="items-center">
                            <Text className="text-[10px] text-[#6B7280]">
                              Rata-rata
                            </Text>
                            <Text className="text-xs font-bold text-black">
                              {stats.temperature.avg}°C
                            </Text>
                          </View>
                          <View className="items-center">
                            <Text className="text-[10px] text-[#6B7280]">
                              Max
                            </Text>
                            <Text className="text-xs font-bold text-black">
                              {stats.temperature.max}°C
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}

                    {stats.humidity && (
                      <View className="rounded-2xl bg-[#EFF6FF] p-3">
                        <Text className="text-[10px] font-medium text-[#1E3A8A]">
                          Kelembaban (Siklus)
                        </Text>
                        <View className="mt-1 flex-row justify-between">
                          <View className="items-center">
                            <Text className="text-[10px] text-[#6B7280]">
                              Min
                            </Text>
                            <Text className="text-xs font-bold text-black">
                              {stats.humidity.min}%
                            </Text>
                          </View>
                          <View className="items-center">
                            <Text className="text-[10px] text-[#6B7280]">
                              Rata-rata
                            </Text>
                            <Text className="text-xs font-bold text-black">
                              {stats.humidity.avg}%
                            </Text>
                          </View>
                          <View className="items-center">
                            <Text className="text-[10px] text-[#6B7280]">
                              Max
                            </Text>
                            <Text className="text-xs font-bold text-black">
                              {stats.humidity.max}%
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}
                  </View>
                ) : (
                  <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                    <View className="items-center py-4">
                      <Ionicons
                        name="analytics-outline"
                        size={32}
                        color="#D1D5DB"
                      />
                      <Text className="mt-2 text-center text-xs text-[#9CA3AF]">
                        Belum ada data statistik siklus.{"\n"}Data akan muncul
                        setelah sensor mengirim data.
                      </Text>
                    </View>
                  </View>
                )}

                {/* Action buttons */}
                <View className="flex-row gap-3">
                  <Pressable
                    onPress={() => setShowEndModal(true)}
                    className="flex-1 items-center rounded-2xl bg-[#00BF63] py-3 shadow-sm"
                  >
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text className="mt-1 text-xs font-semibold text-white">
                      Tandai Panen
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setShowCancelModal(true)}
                    className="flex-1 items-center rounded-2xl bg-white py-3 shadow-sm"
                  >
                    <Ionicons name="close-circle" size={20} color="#DC2626" />
                    <Text className="mt-1 text-xs font-semibold text-[#DC2626]">
                      Batalkan
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              // No active cycle
              <View className="mt-10 items-center px-6">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-[#F0FDF4]">
                  <Ionicons name="leaf-outline" size={40} color="#00BF63" />
                </View>
                <Text className="mt-4 text-center text-base font-semibold text-black">
                  Belum Ada Siklus Aktif
                </Text>
                <Text className="mt-2 text-center text-xs text-[#6B7280]">
                  Mulai siklus budidaya baru untuk memantau pertumbuhan jamur
                  dan mendapatkan prediksi AI.
                </Text>
                <Pressable
                  onPress={() => setShowStartModal(true)}
                  className="mt-6 flex-row items-center rounded-full bg-[#00BF63] px-8 py-3 shadow-sm"
                >
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text className="ml-2 text-sm font-semibold text-white">
                    Mulai Siklus Baru
                  </Text>
                </Pressable>
              </View>
            )
          ) : (
            // ─── History Tab ────────────────────────────────
            <View>
              {history &&
              history.statistics &&
              (history.statistics.totalCycles ?? 0) > 0 ? (
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <Text className="mb-2 text-xs font-semibold text-[#6B7280]">
                    Ringkasan
                  </Text>
                  <View className="flex-row gap-2">
                    <View className="flex-1 items-center rounded-xl bg-[#F0FDF4] p-2">
                      <Text className="text-lg font-bold text-[#166534]">
                        {history.statistics.totalCycles ?? 0}
                      </Text>
                      <Text className="text-[10px] text-[#6B7280]">Total</Text>
                    </View>
                    <View className="flex-1 items-center rounded-xl bg-[#EFF6FF] p-2">
                      <Text className="text-lg font-bold text-[#1E40AF]">
                        {history.statistics.completedCycles ?? 0}
                      </Text>
                      <Text className="text-[10px] text-[#6B7280]">
                        Selesai
                      </Text>
                    </View>
                    <View className="flex-1 items-center rounded-xl bg-[#FEF2F2] p-2">
                      <Text className="text-lg font-bold text-[#DC2626]">
                        {history.statistics.cancelledCycles ?? 0}
                      </Text>
                      <Text className="text-[10px] text-[#6B7280]">Batal</Text>
                    </View>
                  </View>
                </View>
              ) : null}

              {history && history.cycles.length > 0 ? (
                history.cycles.map((c) => {
                  const sc = statusColor(c.status);
                  return (
                    <View
                      key={c.id}
                      className="mb-3 rounded-3xl bg-white p-4 shadow-sm"
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2">
                            <Text className="text-xs font-semibold text-black">
                              {c.baglogCount} Baglog
                            </Text>
                            <View
                              className={`rounded-full px-2 py-0.5 ${sc.bg}`}
                            >
                              <Text
                                className={`text-[10px] font-medium ${sc.text}`}
                              >
                                {sc.label}
                              </Text>
                            </View>
                          </View>

                          <Text className="mt-1 text-[10px] text-[#6B7280]">
                            {c.baglogType === "jamur_tiram"
                              ? "Jamur Tiram"
                              : c.baglogType === "jamur_kuping"
                                ? "Jamur Kuping"
                                : (c.baglogType ?? "-")}{" "}
                            •{" "}
                            {c.startedAt
                              ? new Date(c.startedAt).toLocaleDateString(
                                  "id-ID",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "-"}
                          </Text>

                          {c.status === "completed" && c.harvestWeight && (
                            <Text className="mt-1 text-[10px] text-[#16A34A]">
                              Hasil panen: {c.harvestWeight}g • Kualitas:{" "}
                              {c.harvestQuality ?? "-"}
                            </Text>
                          )}
                          {c.status === "cancelled" && c.cancelReason && (
                            <Text className="mt-1 text-[10px] text-[#DC2626]">
                              Alasan: {c.cancelReason}
                            </Text>
                          )}
                          {c.cycleDuration && (
                            <Text className="mt-0.5 text-[10px] text-[#6B7280]">
                              Durasi: {c.cycleDuration} hari
                            </Text>
                          )}
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color="#D1D5DB"
                        />
                      </View>
                    </View>
                  );
                })
              ) : (
                <View className="mt-10 items-center">
                  <Ionicons name="time-outline" size={48} color="#D1D5DB" />
                  <Text className="mt-3 text-xs text-[#9CA3AF]">
                    Belum ada riwayat siklus
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* FAB – start new cycle (only when no active & on active tab) */}
        {!isLoading && !hasActive && tab === "active" ? null : null}
      </View>

      {/* ─── START CYCLE MODAL ───────────────────────────────── */}
      <Modal
        visible={showStartModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStartModal(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-base font-semibold text-black">
                Mulai Siklus Baru
              </Text>
              <Pressable onPress={() => setShowStartModal(false)}>
                <Ionicons name="close" size={22} color="#6B7280" />
              </Pressable>
            </View>

            <Text className="mb-1 text-xs text-[#6B7280]">Jumlah Baglog *</Text>
            <TextInput
              className="mb-3 rounded-xl bg-[#F9FAFB] px-4 py-3 text-sm text-black"
              placeholder="Masukkan jumlah baglog (mis. 100)"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={baglogCount}
              onChangeText={setBaglogCount}
            />

            <Text className="mb-1 text-xs text-[#6B7280]">Jenis Baglog</Text>
            <View className="mb-3 flex-row gap-2">
              {[
                { value: "jamur_tiram", label: "Jamur Tiram" },
                { value: "jamur_kuping", label: "Jamur Kuping" },
              ].map((opt) => (
                <Pressable
                  key={opt.value}
                  onPress={() => setBaglogType(opt.value)}
                  className={`flex-1 items-center rounded-xl py-2 ${
                    baglogType === opt.value ? "bg-[#00BF63]" : "bg-[#F9FAFB]"
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${
                      baglogType === opt.value ? "text-white" : "text-[#6B7280]"
                    }`}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mb-1 text-xs text-[#6B7280]">
              Estimasi Hari Panen
            </Text>
            <TextInput
              className="mb-3 rounded-xl bg-[#F9FAFB] px-4 py-3 text-sm text-black"
              placeholder="35"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={estimatedDays}
              onChangeText={setEstimatedDays}
            />

            <Text className="mb-1 text-xs text-[#6B7280]">
              Catatan (opsional)
            </Text>
            <TextInput
              className="mb-4 rounded-xl bg-[#F9FAFB] px-4 py-3 text-sm text-black"
              placeholder="Catatan tambahan..."
              placeholderTextColor="#9CA3AF"
              multiline
              value={notes}
              onChangeText={setNotes}
            />

            <Pressable
              onPress={handleStartCycle}
              disabled={isStarting}
              className={`items-center rounded-2xl py-4 ${isStarting ? "bg-[#86EFAC]" : "bg-[#00BF63]"}`}
            >
              {isStarting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-sm font-semibold text-white">
                  Mulai Siklus
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ─── END CYCLE (HARVEST) MODAL ─────────────────────── */}
      <Modal
        visible={showEndModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEndModal(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-base font-semibold text-black">
                Tandai Panen
              </Text>
              <Pressable onPress={() => setShowEndModal(false)}>
                <Ionicons name="close" size={22} color="#6B7280" />
              </Pressable>
            </View>

            <Text className="mb-1 text-xs text-[#6B7280]">
              Berat Panen (gram, opsional)
            </Text>
            <TextInput
              className="mb-3 rounded-xl bg-[#F9FAFB] px-4 py-3 text-sm text-black"
              placeholder="Contoh: 5000"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={harvestWeight}
              onChangeText={setHarvestWeight}
            />

            <Text className="mb-1 text-xs text-[#6B7280]">Kualitas Panen</Text>
            <View className="mb-3 flex-row gap-2">
              {[
                { value: "baik", label: "Baik", emoji: "🟢" },
                { value: "sedang", label: "Sedang", emoji: "🟡" },
                { value: "kurang", label: "Kurang", emoji: "🔴" },
              ].map((opt) => (
                <Pressable
                  key={opt.value}
                  onPress={() => setHarvestQuality(opt.value)}
                  className={`flex-1 items-center rounded-xl py-2 ${
                    harvestQuality === opt.value
                      ? "bg-[#00BF63]"
                      : "bg-[#F9FAFB]"
                  }`}
                >
                  <Text className="text-sm">{opt.emoji}</Text>
                  <Text
                    className={`text-[10px] font-medium ${
                      harvestQuality === opt.value
                        ? "text-white"
                        : "text-[#6B7280]"
                    }`}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mb-1 text-xs text-[#6B7280]">
              Catatan (opsional)
            </Text>
            <TextInput
              className="mb-4 rounded-xl bg-[#F9FAFB] px-4 py-3 text-sm text-black"
              placeholder="Catatan panen..."
              placeholderTextColor="#9CA3AF"
              multiline
              value={harvestNotes}
              onChangeText={setHarvestNotes}
            />

            <Pressable
              onPress={handleEndCycle}
              disabled={isEnding}
              className={`items-center rounded-2xl py-4 ${isEnding ? "bg-[#86EFAC]" : "bg-[#00BF63]"}`}
            >
              {isEnding ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-sm font-semibold text-white">
                  Selesaikan & Panen
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ─── CANCEL CYCLE MODAL ────────────────────────────── */}
      <Modal
        visible={showCancelModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCancelModal(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-base font-semibold text-[#DC2626]">
                Batalkan Siklus
              </Text>
              <Pressable onPress={() => setShowCancelModal(false)}>
                <Ionicons name="close" size={22} color="#6B7280" />
              </Pressable>
            </View>

            <View className="mb-4 rounded-xl bg-[#FEF2F2] p-3">
              <Text className="text-xs text-[#991B1B]">
                Perhatian: Siklus yang dibatalkan tidak dapat diaktifkan
                kembali. Data sensor akan tetap tersimpan.
              </Text>
            </View>

            <Text className="mb-1 text-xs text-[#6B7280]">
              Alasan Pembatalan (opsional)
            </Text>
            <TextInput
              className="mb-4 rounded-xl bg-[#F9FAFB] px-4 py-3 text-sm text-black"
              placeholder="Alasan pembatalan..."
              placeholderTextColor="#9CA3AF"
              multiline
              value={cancelReason}
              onChangeText={setCancelReason}
            />

            <Pressable
              onPress={handleCancelCycle}
              disabled={isCancelling}
              className={`items-center rounded-2xl py-4 ${isCancelling ? "bg-[#FECACA]" : "bg-[#DC2626]"}`}
            >
              {isCancelling ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-sm font-semibold text-white">
                  Ya, Batalkan Siklus
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      <BottomNav
        active="analysis"
        onCenterPress={() => router.push("/(tabs)/prediction" as never)}
      />
    </SafeAreaView>
  );
}
