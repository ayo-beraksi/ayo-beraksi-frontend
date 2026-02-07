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
import * as inferenceService from "@/services/inference";

// ─── Types ───────────────────────────────────────────────────────────
type Prediksi = {
  prediksiPanen?: {
    hariLagi?: number;
    tanggalPanen?: string;
    kepercayaan?: string;
    pesan?: string;
  };
  risikoGagal?: {
    status?: string;
    level?: string;
    probabilitas?: string;
    pesan?: string;
  };
  anomali?: {
    terdeteksi?: boolean;
    skor?: number;
    alasan?: string[];
    pesan?: string;
  };
  rekomendasi?: string[];
  tingkatKeparahan?: string;
  kondisiSaatIni?: {
    suhu?: string;
    suhuVariasi?: string;
    kelembaban?: string;
    kelembabanVariasi?: string;
    panas?: string;
    jumlahBaglog?: number;
    jumlahSampel?: number;
  };
  versiModel?: string;
  fiturDigunakan?: number | Record<string, unknown> | null;
};

type SiklusInfo = {
  id?: string;
  baglogCount?: number;
  baglogType?: string;
  daysElapsed?: number;
  startedAt?: string;
};

type PredictionState = {
  loading: boolean;
  error: string | null;
  errorDetail: string | null;
  prediksi: Prediksi | null;
  siklus: SiklusInfo | null;
  performance: { totalLatencyMs?: number; inferenceLatencyMs?: number } | null;
};

export default function PredictionScreen() {
  const router = useRouter();
  const mountedRef = React.useRef(true);
  const abortRef = React.useRef<AbortController | null>(null);

  const [state, setState] = React.useState<PredictionState>({
    loading: false,
    error: null,
    errorDetail: null,
    prediksi: null,
    siklus: null,
    performance: null,
  });

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const fetchPrediction = React.useCallback(async () => {
    if (!mountedRef.current) return;

    // Cancel any pending request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((s) => ({
      ...s,
      loading: true,
      error: null,
      errorDetail: null,
    }));

    try {
      // POST /api/inference/predict — body is {} (deviceId optional)
      // Backend takes baglogCount from active cycle automatically
      const data = await inferenceService.predict({
        signal: controller.signal,
      });
      if (!mountedRef.current) return;

      // apiRequest only resolves on 200 OK, so data.success is always true here
      setState({
        loading: false,
        error: null,
        errorDetail: null,
        prediksi: data.prediksi ?? null,
        siklus: data.siklus ?? null,
        performance: data.performance ?? null,
      });
    } catch (e: any) {
      if (!mountedRef.current) return;
      // Ignore abort errors
      if (e?.name === "AbortError") return;

      let errorMsg = "Terjadi kesalahan saat melakukan prediksi";
      let detail: string | null = null;
      let prediksiData: Prediksi | null = null;
      let siklusData: SiklusInfo | null = null;
      const statusCode = e?.status as number | undefined;

      // apiRequest throws ApiError on non-200 responses
      // ApiError.data contains the parsed JSON body from backend
      try {
        const apiData = e?.data as any;
        // Backend error shapes:
        // 400: { error, message, nextStep }               (no active cycle)
        // 404: { error, message, saran, cycle }            (no sensor data)
        // 503: { error, message, circuitBreaker, prediksi } (ML down, fallback)
        // 500: { error, message, prediksi: null }
        //   0: network error { url }
        errorMsg = apiData?.message ?? apiData?.error ?? e?.message ?? errorMsg;

        // Prefix with status code for clarity
        if (statusCode && statusCode > 0) {
          errorMsg = `[${statusCode}] ${errorMsg}`;
        }

        detail = apiData?.nextStep ?? apiData?.saran ?? null;
        prediksiData = apiData?.prediksi ?? null;
        siklusData = apiData?.cycle ?? null;
      } catch (_parseErr) {
        // keep defaults
      }

      setState({
        loading: false,
        error: errorMsg,
        errorDetail: detail,
        prediksi: prediksiData,
        siklus: siklusData,
        performance: null,
      });
    }
  }, []);

  // Not auto-fetching to avoid ANR; user taps button to start

  const { loading, error, errorDetail, prediksi, siklus, performance } = state;
  const panen = prediksi?.prediksiPanen;
  const risiko = prediksi?.risikoGagal;
  const anomali = prediksi?.anomali;
  const rekomendasi = prediksi?.rekomendasi;
  const kondisi = prediksi?.kondisiSaatIni;

  // ─── Severity color helpers ─────────────────────────────────
  const severityColor = () => {
    switch (prediksi?.tingkatKeparahan) {
      case "Kritis":
        return {
          bg: "bg-[#FEE2E2]",
          textCls: "text-[#DC2626]",
          hex: "#DC2626",
          icon: "alert-circle" as const,
        };
      case "Peringatan":
        return {
          bg: "bg-[#FEF3C7]",
          textCls: "text-[#D97706]",
          hex: "#D97706",
          icon: "warning" as const,
        };
      default:
        return {
          bg: "bg-[#DCFCE7]",
          textCls: "text-[#16A34A]",
          hex: "#16A34A",
          icon: "checkmark-circle" as const,
        };
    }
  };

  const sc = severityColor();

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
              <Text className="text-sm font-semibold text-black">
                Prediksi AI
              </Text>
              <Text className="text-[10px] text-[#6B7280]">
                Analisis cerdas budidaya jamur
              </Text>
            </View>
          </View>
          <Pressable
            onPress={fetchPrediction}
            disabled={loading}
            className="h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <Ionicons
              name="refresh"
              size={16}
              color={loading ? "#D1D5DB" : "#6B7280"}
            />
          </Pressable>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Initial state – not yet fetched */}
          {!loading && !error && !prediksi && (
            <View className="mt-16 items-center px-6">
              <View className="h-24 w-24 items-center justify-center rounded-full bg-[#E0F7EC]">
                <Ionicons name="sparkles" size={40} color="#00BF63" />
              </View>
              <Text className="mt-5 text-center text-base font-semibold text-black">
                Prediksi AI Siap Digunakan
              </Text>
              <Text className="mt-2 text-center text-xs text-[#6B7280]">
                Tekan tombol di bawah untuk menganalisis data sensor dan
                mendapatkan prediksi panen dari AI.
              </Text>
              <Pressable
                onPress={fetchPrediction}
                className="mt-6 flex-row items-center rounded-full bg-[#00BF63] px-8 py-3.5 shadow-sm"
              >
                <Ionicons name="sparkles" size={18} color="#fff" />
                <Text className="ml-2 text-sm font-semibold text-white">
                  Mulai Prediksi
                </Text>
              </Pressable>
            </View>
          )}

          {/* Loading state */}
          {loading && (
            <View className="mt-20 items-center">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-[#E0F7EC]">
                <ActivityIndicator size="large" color="#00BF63" />
              </View>
              <Text className="mt-4 text-sm font-semibold text-black">
                Menganalisis data...
              </Text>
              <Text className="mt-1 text-xs text-[#6B7280]">
                Memproses data sensor dan melakukan prediksi
              </Text>
            </View>
          )}

          {/* Error state – no active cycle */}
          {!loading && error && !prediksi && (
            <View className="mt-10 items-center px-4">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-[#FEF2F2]">
                <Ionicons
                  name="alert-circle-outline"
                  size={40}
                  color="#DC2626"
                />
              </View>
              <Text className="mt-4 text-center text-sm font-semibold text-[#DC2626]">
                {error}
              </Text>
              {errorDetail && (
                <View className="mt-3 w-full rounded-2xl bg-[#FFF7ED] p-4">
                  <View className="flex-row items-start">
                    <Ionicons
                      name="information-circle"
                      size={16}
                      color="#D97706"
                    />
                    <Text className="ml-2 flex-1 text-xs text-[#92400E]">
                      {errorDetail}
                    </Text>
                  </View>
                </View>
              )}

              {/* Suggest starting cycle */}
              {error.toLowerCase().includes("siklus") && (
                <Pressable
                  onPress={() => router.push("/(tabs)/device-detail" as never)}
                  className="mt-5 flex-row items-center rounded-full bg-[#00BF63] px-6 py-3 shadow-sm"
                >
                  <Ionicons name="add-circle" size={18} color="#fff" />
                  <Text className="ml-2 text-xs font-semibold text-white">
                    Mulai Siklus Budidaya
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={fetchPrediction}
                className="mt-3 rounded-full bg-white px-6 py-2 shadow-sm"
              >
                <Text className="text-xs font-semibold text-[#00BF63]">
                  Coba Lagi
                </Text>
              </Pressable>
            </View>
          )}

          {/* Prediction results */}
          {!loading && prediksi && (
            <View>
              {/* Banner if this is a fallback/error prediction (e.g. 503) */}
              {error && (
                <View className="mb-3 flex-row items-center rounded-2xl bg-[#FFF7ED] p-3">
                  <Ionicons name="warning-outline" size={16} color="#D97706" />
                  <Text className="ml-2 flex-1 text-xs text-[#92400E]">
                    {error}
                  </Text>
                </View>
              )}

              {/* Overall severity badge */}
              <View
                className={`mb-3 flex-row items-center rounded-2xl p-3 ${sc.bg}`}
              >
                <Ionicons name={sc.icon} size={20} color={sc.hex} />
                <Text className={`ml-2 text-xs font-semibold ${sc.textCls}`}>
                  Tingkat Keparahan: {prediksi.tingkatKeparahan ?? "Normal"}
                </Text>
              </View>

              {/* Cycle info (if available) */}
              {siklus && (
                <View className="mb-3 rounded-2xl bg-white p-3 shadow-sm">
                  <Text className="mb-1 text-[10px] font-medium text-[#6B7280]">
                    INFO SIKLUS
                  </Text>
                  <View className="flex-row flex-wrap gap-3">
                    <View>
                      <Text className="text-[10px] text-[#9CA3AF]">Baglog</Text>
                      <Text className="text-xs font-bold text-black">
                        {siklus.baglogCount ?? "-"}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-[10px] text-[#9CA3AF]">
                        Hari ke-
                      </Text>
                      <Text className="text-xs font-bold text-black">
                        {siklus.daysElapsed ?? "-"}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-[10px] text-[#9CA3AF]">Jenis</Text>
                      <Text className="text-xs font-bold text-black">
                        {siklus.baglogType === "jamur_tiram"
                          ? "Tiram"
                          : siklus.baglogType === "jamur_kuping"
                            ? "Kuping"
                            : (siklus.baglogType ?? "-")}
                      </Text>
                    </View>
                    {siklus.startedAt && (
                      <View>
                        <Text className="text-[10px] text-[#9CA3AF]">
                          Mulai
                        </Text>
                        <Text className="text-xs font-bold text-black">
                          {new Date(siklus.startedAt).toLocaleDateString(
                            "id-ID",
                            { day: "numeric", month: "short" },
                          )}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* ─── Prediksi Panen ─────────────────────────── */}
              {panen && (
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-[#D8F9E7]">
                      <Text className="text-sm">🌾</Text>
                    </View>
                    <Text className="ml-2 text-sm font-semibold text-black">
                      Prediksi Panen
                    </Text>
                  </View>

                  <View className="mb-3 items-center rounded-2xl bg-[#F0FDF4] p-4">
                    <Text className="text-4xl font-bold text-[#166534]">
                      {panen.hariLagi ?? "?"}
                    </Text>
                    <Text className="mt-1 text-xs text-[#166534]">
                      Hari Lagi
                    </Text>
                    {panen.kepercayaan && (
                      <View className="mt-2 rounded-full bg-white px-3 py-1">
                        <Text className="text-[10px] text-[#6B7280]">
                          Kepercayaan: {panen.kepercayaan}
                        </Text>
                      </View>
                    )}
                  </View>

                  {panen.tanggalPanen && (
                    <View className="rounded-xl bg-[#F9FAFB] p-3">
                      <View className="flex-row items-center">
                        <Ionicons
                          name="calendar-outline"
                          size={14}
                          color="#6B7280"
                        />
                        <Text className="ml-2 text-xs text-[#374151]">
                          Estimasi: {panen.tanggalPanen}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* ─── Risiko Gagal Panen ─────────────────────── */}
              {risiko && (
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center">
                    <View
                      className={`h-8 w-8 items-center justify-center rounded-full ${
                        risiko.status === "Berisiko"
                          ? "bg-[#FEE2E2]"
                          : "bg-[#F0FDF4]"
                      }`}
                    >
                      <Text className="text-sm">
                        {risiko.status === "Berisiko" ? "⚠️" : "✅"}
                      </Text>
                    </View>
                    <Text className="ml-2 text-sm font-semibold text-black">
                      Risiko Gagal Panen
                    </Text>
                  </View>

                  <View
                    className={`mb-2 flex-row items-center justify-between rounded-2xl p-3 ${
                      risiko.status === "Berisiko"
                        ? "bg-[#FEF2F2]"
                        : "bg-[#F0FDF4]"
                    }`}
                  >
                    <View>
                      <Text className="text-[10px] text-[#6B7280]">Status</Text>
                      <Text
                        className={`text-lg font-bold ${
                          risiko.status === "Berisiko"
                            ? "text-[#DC2626]"
                            : "text-[#16A34A]"
                        }`}
                      >
                        {risiko.status ?? "-"}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-[10px] text-[#6B7280]">Level</Text>
                      <Text
                        className={`text-sm font-semibold ${
                          risiko.level === "Tinggi" || risiko.level === "Kritis"
                            ? "text-[#DC2626]"
                            : risiko.level === "Sedang"
                              ? "text-[#D97706]"
                              : "text-[#16A34A]"
                        }`}
                      >
                        {risiko.level ?? "-"}
                      </Text>
                    </View>
                    {risiko.probabilitas && (
                      <View className="items-end">
                        <Text className="text-[10px] text-[#6B7280]">
                          Probabilitas
                        </Text>
                        <Text className="text-sm font-semibold text-black">
                          {risiko.probabilitas}
                        </Text>
                      </View>
                    )}
                  </View>

                  {risiko.pesan && (
                    <Text className="text-xs text-[#374151]">
                      {risiko.pesan}
                    </Text>
                  )}
                </View>
              )}

              {/* ─── Deteksi Anomali ────────────────────────── */}
              {anomali && (
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center">
                    <View
                      className={`h-8 w-8 items-center justify-center rounded-full ${
                        anomali.terdeteksi ? "bg-[#FEF3C7]" : "bg-[#F0FDF4]"
                      }`}
                    >
                      <Text className="text-sm">
                        {anomali.terdeteksi ? "🚨" : "✅"}
                      </Text>
                    </View>
                    <Text className="ml-2 text-sm font-semibold text-black">
                      Deteksi Anomali
                    </Text>
                  </View>

                  <View
                    className={`rounded-2xl p-3 ${
                      anomali.terdeteksi ? "bg-[#FEF3C7]" : "bg-[#F0FDF4]"
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        anomali.terdeteksi ? "text-[#92400E]" : "text-[#166534]"
                      }`}
                    >
                      {anomali.pesan ?? "-"}
                    </Text>

                    {anomali.skor != null && (
                      <Text className="mt-1 text-[10px] text-[#6B7280]">
                        Skor anomali:{" "}
                        {typeof anomali.skor === "number"
                          ? anomali.skor.toFixed(3)
                          : String(anomali.skor)}
                      </Text>
                    )}
                  </View>

                  {anomali.alasan && anomali.alasan.length > 0 && (
                    <View className="mt-2">
                      <Text className="mb-1 text-[10px] font-medium text-[#6B7280]">
                        Alasan:
                      </Text>
                      {anomali.alasan.map((a, i) => (
                        <View key={i} className="mb-1 flex-row items-start">
                          <Text className="mr-1 text-xs text-[#D97706]">•</Text>
                          <Text className="flex-1 text-xs text-[#374151]">
                            {typeof a === "string" ? a : JSON.stringify(a)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* ─── Kondisi Saat Ini ───────────────────────── */}
              {kondisi && (
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF]">
                      <Text className="text-sm">📊</Text>
                    </View>
                    <Text className="ml-2 text-sm font-semibold text-black">
                      Kondisi Lingkungan
                    </Text>
                  </View>

                  <View className="mb-2 flex-row gap-2">
                    <View className="flex-1 rounded-2xl bg-[#FEF2F2] p-3">
                      <Text className="text-[10px] text-[#991B1B]">Suhu</Text>
                      <Text className="mt-1 text-lg font-bold text-[#991B1B]">
                        {kondisi.suhu ?? "-"}
                      </Text>
                      {kondisi.suhuVariasi && (
                        <Text className="text-[10px] text-[#B91C1C]">
                          Variasi: {kondisi.suhuVariasi}
                        </Text>
                      )}
                    </View>
                    <View className="flex-1 rounded-2xl bg-[#EFF6FF] p-3">
                      <Text className="text-[10px] text-[#1E3A8A]">
                        Kelembaban
                      </Text>
                      <Text className="mt-1 text-lg font-bold text-[#1E3A8A]">
                        {kondisi.kelembaban ?? "-"}
                      </Text>
                      {kondisi.kelembabanVariasi && (
                        <Text className="text-[10px] text-[#1D4ED8]">
                          Variasi: {kondisi.kelembabanVariasi}
                        </Text>
                      )}
                    </View>
                  </View>

                  <View className="flex-row gap-2">
                    <View className="flex-1 rounded-2xl bg-[#FFF7ED] p-3">
                      <Text className="text-[10px] text-[#9A3412]">Panas</Text>
                      <Text className="mt-1 text-lg font-bold text-[#9A3412]">
                        {kondisi.panas ?? "-"}
                      </Text>
                    </View>
                    <View className="flex-1 rounded-2xl bg-[#F5F3FF] p-3">
                      <Text className="text-[10px] text-[#5B21B6]">Baglog</Text>
                      <Text className="mt-1 text-lg font-bold text-[#5B21B6]">
                        {kondisi.jumlahBaglog ?? "-"}
                      </Text>
                      {kondisi.jumlahSampel != null && (
                        <Text className="text-[10px] text-[#7C3AED]">
                          {kondisi.jumlahSampel} sampel
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              )}

              {/* ─── Rekomendasi ─────────────────────────────── */}
              {rekomendasi && rekomendasi.length > 0 && (
                <View className="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                  <View className="mb-3 flex-row items-center">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-[#DBEAFE]">
                      <Text className="text-sm">💡</Text>
                    </View>
                    <Text className="ml-2 text-sm font-semibold text-black">
                      Rekomendasi
                    </Text>
                  </View>

                  {rekomendasi.map((r, i) => (
                    <View key={i} className="mb-2 rounded-xl bg-[#F9FAFB] p-3">
                      <Text className="text-xs text-[#374151]">
                        {typeof r === "string" ? r : JSON.stringify(r)}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* ─── Metadata ────────────────────────────────── */}
              {(prediksi.versiModel || performance) && (
                <View className="mb-3 rounded-2xl bg-[#F9FAFB] p-3">
                  <Text className="mb-1 text-[10px] font-medium text-[#9CA3AF]">
                    INFORMASI TEKNIS
                  </Text>
                  <View className="flex-row flex-wrap gap-x-4 gap-y-1">
                    {prediksi.versiModel && (
                      <Text className="text-[10px] text-[#9CA3AF]">
                        Model: {prediksi.versiModel}
                      </Text>
                    )}
                    {prediksi.fiturDigunakan != null && (
                      <Text className="text-[10px] text-[#9CA3AF]">
                        Fitur:{" "}
                        {typeof prediksi.fiturDigunakan === "object"
                          ? Object.keys(prediksi.fiturDigunakan).length
                          : String(prediksi.fiturDigunakan)}
                      </Text>
                    )}
                    {performance?.totalLatencyMs != null && (
                      <Text className="text-[10px] text-[#9CA3AF]">
                        Latensi: {performance.totalLatencyMs}ms
                      </Text>
                    )}
                    {performance?.inferenceLatencyMs != null && (
                      <Text className="text-[10px] text-[#9CA3AF]">
                        Inferensi: {performance.inferenceLatencyMs}ms
                      </Text>
                    )}
                  </View>
                </View>
              )}

              {/* Refresh button */}
              <Pressable
                onPress={fetchPrediction}
                disabled={loading}
                className="mt-1 items-center rounded-2xl bg-[#00BF63] py-4 shadow-sm"
              >
                <View className="flex-row items-center">
                  <Ionicons name="sparkles" size={18} color="#fff" />
                  <Text className="ml-2 text-sm font-semibold text-white">
                    Perbarui Prediksi
                  </Text>
                </View>
              </Pressable>

              {/* Fallback: show if prediksi exists but no cards rendered */}
              {!panen && !risiko && !anomali && !kondisi && (
                <View className="mt-3 rounded-2xl bg-[#FFF7ED] p-4">
                  <View className="flex-row items-center">
                    <Ionicons
                      name="information-circle"
                      size={16}
                      color="#D97706"
                    />
                    <Text className="ml-2 text-xs font-semibold text-[#92400E]">
                      Data prediksi diterima tapi format tidak dikenali
                    </Text>
                  </View>
                  <Text className="mt-2 text-[10px] text-[#78716C]">
                    Keys: {Object.keys(prediksi).join(", ") || "(empty)"}
                  </Text>
                </View>
              )}

              {/* Raw response viewer removed — no longer needed */}
            </View>
          )}
        </ScrollView>
      </View>

      <BottomNav onCenterPress={fetchPrediction} />
    </SafeAreaView>
  );
}
