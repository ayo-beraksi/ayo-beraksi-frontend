import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";

const FILTERS = ["semua", "ai", "sensor", "kontrol"] as const;

type FilterType = (typeof FILTERS)[number];

type LogItem = {
  id: string;
  type: "ai" | "sensor" | "kontrol";
  title: string;
  description: string;
  time: string;
  subtitle: string;
};

const LOGS: LogItem[] = [
  {
    id: "1",
    type: "ai",
    title: "Prediksi AI dibuat",
    description: "Tgl Panen: 22/09/25, Akurasi: 90.3%",
    subtitle: "19 Okt 2025, 08:19",
    time: "08:19",
  },
  {
    id: "2",
    type: "ai",
    title: "Prediksi AI dibuat",
    description: "Tgl Panen: 23/09/25, Akurasi: 94.5%",
    subtitle: "18 Okt 2025, 08:04",
    time: "08:04",
  },
  {
    id: "3",
    type: "kontrol",
    title: "Kontrol manual",
    description: "Beralih ke mode otomatis",
    subtitle: "18 Okt 2025, 07:54",
    time: "07:54",
  },
];

const HistoryDetailScreen: React.FC = () => {
  const router = useRouter();
  const { deviceId } = useLocalSearchParams<{ deviceId?: string }>();
  const [activeFilter, setActiveFilter] = useState<FilterType>("semua");

  const filteredLogs = useMemo(() => {
    if (activeFilter === "semua") return LOGS;
    return LOGS.filter((log) => log.type === activeFilter);
  }, [activeFilter]);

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

  const showEmptyState = filteredLogs.length === 0 && activeFilter === "sensor";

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
              {deviceId === "iot-monitor-v2"
                ? "IoT Monitor V2"
                : "FungiSense Pro"}
            </Text>
          </View>
        </View>

        {/* Filter chips */}
        <View className="mb-3 flex-row items-center">
          {renderFilterChip("semua", "Semua")}
          {renderFilterChip("ai", "AI")}
          {renderFilterChip("sensor", "Sensor")}
          {renderFilterChip("kontrol", "Kontrol")}
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {showEmptyState ? (
            <View className="mt-16 items-center">
              <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-[#E6FAF1]">
                <Ionicons name="funnel-outline" size={28} color="#00BF63" />
              </View>
              <Text className="mb-1 text-sm font-semibold text-black">
                Tidak Ada Log
              </Text>
              <Text className="text-center text-[11px] text-[#6B7280]">
                Belum ada log dengan kategori "sensor".
              </Text>
            </View>
          ) : (
            filteredLogs.map((log) => {
              const isAI = log.type === "ai";
              const isSensor = log.type === "sensor";
              const isKontrol = log.type === "kontrol";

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
