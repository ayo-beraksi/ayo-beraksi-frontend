import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";

const SettingsDetailScreen: React.FC = () => {
  const router = useRouter();
  const { deviceId } = useLocalSearchParams<{ deviceId?: string }>();

  const isIotMonitor = deviceId === "iot-monitor-v2";
  const deviceName = isIotMonitor ? "IoT Monitor V2" : "FungiSense Pro";

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-5 pb-6">
        {/* Header */}
        <View className="mb-3 mt-3 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Pressable
              onPress={() => router.back()}
              className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6]"
            >
              <Ionicons name="chevron-back" size={18} color="#111827" />
            </Pressable>
            <Text className="text-sm font-semibold text-black">Pengaturan</Text>
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Informasi Perangkat */}
          <View className="mb-4 rounded-3xl bg-[#F9FAFB] p-4">
            <Text className="mb-3 text-xs font-semibold text-[#6B7280]">
              Informasi Perangkat
            </Text>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Nama</Text>
              <Pressable>
                <Text className="text-[11px] font-semibold text-[#00BF63]">
                  {deviceName}
                </Text>
              </Pressable>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Bluetooth ID</Text>
              <Text className="text-[11px] font-semibold text-black">
                FC-002
              </Text>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Status</Text>
              <View className="rounded-full bg-[#DCFCE7] px-3 py-1">
                <Text className="text-[11px] font-medium text-[#16A34A]">
                  Online
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Ditambahkan</Text>
              <Text className="text-[11px] font-semibold text-black">
                18/10/2025
              </Text>
            </View>
          </View>

          {/* Preset Jamur */}
          <View className="mb-4 rounded-3xl bg-[#F9FAFB] p-4">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-xs font-semibold text-[#6B7280]">
                Preset Jamur
              </Text>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/settings-preset",
                    params: { deviceId },
                  })
                }
                className="rounded-full bg-[#00BF63] px-3 py-1"
              >
                <Text className="text-[11px] font-medium text-white">
                  Ubah Preset Jamur
                </Text>
              </Pressable>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Jenis</Text>
              <Text className="text-[11px] font-semibold text-black">
                Jamur Tiram
              </Text>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Target Suhu</Text>
              <Text className="text-[11px] font-semibold text-black">
                24°C
              </Text>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Target Kelembaban</Text>
              <Text className="text-[11px] font-semibold text-black">
                85.0%
              </Text>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Fase Saat Ini</Text>
              <Text className="text-[11px] font-semibold text-[#4F46E5]">
                Inokulasi
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">Siklus Dimulai</Text>
              <Text className="text-[11px] font-semibold text-black">
                18/10/2025
              </Text>
            </View>
          </View>

          {/* Aksi */}
          <View className="mb-4 rounded-3xl bg-[#F9FAFB] p-4">
            <Text className="mb-3 text-xs font-semibold text-[#6B7280]">
              Aksi
            </Text>

            <Pressable className="mb-3 flex-row items-center justify-between rounded-2xl bg-white px-3 py-2">
              <Text className="text-[11px] text-[#6B7280]">Ubah Nama</Text>
              <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
            </Pressable>

            <Pressable className="mb-3 flex-row items-center justify-between rounded-2xl bg-white px-3 py-2">
              <Text className="text-[11px] text-[#6B7280]">Ubah Preset Jamur</Text>
              <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
            </Pressable>

            <Pressable className="mb-3 flex-row items-center justify-between rounded-2xl bg-white px-3 py-2">
              <Text className="text-[11px] text-[#6B7280]">
                Hubungkan Ulang Bluetooth
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
            </Pressable>

            <Pressable className="mt-1 flex-row items-center justify-between rounded-2xl border border-[#F97373] bg-[#FEF2F2] px-3 py-2">
              <Text className="text-[11px] font-semibold text-[#DC2626]">
                Hapus Perangkat
              </Text>
              <Ionicons name="trash-outline" size={16} color="#DC2626" />
            </Pressable>
          </View>
        </ScrollView>
      </View>

      <BottomNav active="settings" />
    </SafeAreaView>
  );
};

export default SettingsDetailScreen;
