import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";

export default function HomeScreen() {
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
                  JD
                </Text>
              </View>
              <View className="ml-3">
                <Text className="text-xs text-secondary">Selamat pagi!</Text>
                <Text className="text-base font-semibold text-black">
                  John Doe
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
              <View className="h-9 w-9 items-center justify-center rounded-full bg-[#00BF63] shadow-sm">
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </View>
            </View>
          </View>
    
          {/* Status pertumbuhan card */}
          <View className="mb-4 rounded-3xl bg-[#D8F9E7] p-4">
            <View className="mb-2 flex-row items-center justify-between">
              <View className="rounded-full bg-[#BDF1D6] px-3 py-1">
                <Text className="text-[11px] font-medium text-primary-green">
                  Status Pertumbuhan
                </Text>
              </View>
              <View className="rounded-full bg-[#BDF1D6] px-2 py-1">
                <Text className="text-[11px] text-primary-green">6 Hari lagi</Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-4">
                <Text className="text-base font-semibold text-[#064E3B]">
                  Perkiraan Waktu Panen
                </Text>
                <Text className="mt-2 text-[11px] text-[#047857]">
                  Monitor perkembangan jamur Anda untuk hasil panen optimal.
                </Text>
              </View>

              <View className="items-center justify-center">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-[#BDF1D6]">
                  <View className="h-16 w-16 items-center justify-center rounded-full bg-white">
                    <Text className="text-xs text-secondary">Perkiraan</Text>
                    <Text className="text-2xl font-semibold text-primary-green">
                      6
                    </Text>
                    <Text className="text-[10px] text-secondary">Hari lagi</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* FungiSense card */}
          <View className="mt-1 rounded-3xl bg-white p-4 shadow-sm">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="text-[12px] font-semibold text-black">
                  FungiSense Pro
                </Text>
                <Text className="text-[11px] text-secondary">Jamur Tiram</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            </View>

            <View className="mb-3 flex-row flex-wrap gap-2">
              <View className="rounded-full bg-[#E7F5FF] px-3 py-1">
                <Text className="text-[11px] text-[#0284C7]">Mode Otomatis</Text>
              </View>
              <View className="rounded-full bg-[#F3E8FF] px-3 py-1">
                <Text className="text-[11px] text-[#7C3AED]">
                  Fase: Inokulasi
                </Text>
              </View>
            </View>

            {/* Metrics grid */}
            <View className="mb-3 flex-row gap-3">
              <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                <Text className="text-[11px] text-secondary">Suhu</Text>
                <Text className="mt-1 text-lg font-semibold text-black">
                  20°C
                </Text>
                <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                  Terakhir diperbarui 10/16, 21:59
                </Text>
              </View>

              <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                <Text className="text-[11px] text-secondary">Kelembaban</Text>
                <Text className="mt-1 text-lg font-semibold text-black">
                  80.0%
                </Text>
                <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                  Terakhir diperbarui 10/16, 21:59
                </Text>
              </View>
            </View>

            <View className="mb-3 flex-row gap-3">
              <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                <Text className="text-[11px] text-secondary">Heater</Text>
                <Text className="mt-1 text-sm font-semibold text-black">
                  Menyala
                </Text>
                <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                  Terakhir diperbarui 10/16, 21:59
                </Text>
              </View>

              <View className="flex-1 rounded-2xl bg-[#F9FAFB] p-3">
                <Text className="text-[11px] text-secondary">Kipas</Text>
                <Text className="mt-1 text-sm font-semibold text-black">
                  Menyala
                </Text>
                <Text className="mt-1 text-[10px] text-[#9CA3AF]">
                  Terakhir diperbarui 10/16, 21:59
                </Text>
              </View>
            </View>

            {/* Status card */}
            <View className="mt-1 rounded-2xl border border-[#22C55E] bg-[#ECFDF3] px-4 py-3 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="mr-2 h-6 w-6 items-center justify-center rounded-full bg-[#22C55E]">
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                </View>
                <Text className="text-xs font-medium text-[#166534]">
                  Kondisi Optimal
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>

      <BottomNav active="home" />
    </SafeAreaView>
  );
}
