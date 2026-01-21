import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";

const SettingsPresetScreen: React.FC = () => {
  const router = useRouter();
  const { deviceId } = useLocalSearchParams<{ deviceId?: string }>();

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
            <Text className="text-sm font-semibold text-black">
              Pengaturan
            </Text>
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 32, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        >
          <Text className="mb-3 text-xs font-semibold text-[#6B7280]">
            Pilih Preset Jamur
          </Text>
          <Text className="mb-4 text-[11px] text-[#6B7280]">
            Sistem akan mengoptimalkan kondisi sesuai jenis jamur.
          </Text>

          {/* Card Jamur Tiram */}
          <Pressable className="mb-3 rounded-3xl border border-[#00BF63] bg-[#F0FFF7] p-4">
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-[12px] font-semibold text-black">
                Jamur Tiram
              </Text>
              <View className="rounded-full bg-[#00BF63] px-3 py-1">
                <Text className="text-[10px] font-medium text-white">
                  Preset Saat Ini
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[10px] text-[#6B7280]">Siklus Total</Text>
                <Text className="text-[11px] font-semibold text-black">
                  24°C
                </Text>
                <Text className="text-[10px] text-[#9CA3AF]">24/7</Text>
              </View>

              <View className="items-end">
                <Text className="text-[10px] text-[#6B7280]">Kelembaban</Text>
                <Text className="text-[11px] font-semibold text-black">
                  85.0%
                </Text>
                <Text className="text-[10px] text-[#9CA3AF]">80% - 90%</Text>
              </View>
            </View>
          </Pressable>

          {/* Card Jamur Kuping */}
          <Pressable className="mb-6 rounded-3xl border border-[#E5E7EB] bg-white p-4">
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-[12px] font-semibold text-black">
                Jamur Kuping
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[10px] text-[#6B7280]">Siklus Total</Text>
                <Text className="text-[11px] font-semibold text-black">
                  26°C
                </Text>
                <Text className="text-[10px] text-[#9CA3AF]">24/7</Text>
              </View>

              <View className="items-end">
                <Text className="text-[10px] text-[#6B7280]">Kelembaban</Text>
                <Text className="text-[11px] font-semibold text-black">
                  90.0%
                </Text>
                <Text className="text-[10px] text-[#9CA3AF]">88% - 92%</Text>
              </View>
            </View>
          </Pressable>

          <Pressable className="mt-auto rounded-full bg-[#00BF63] py-3">
            <Text className="text-center text-[13px] font-semibold text-white">
              Ubah Preset
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      <BottomNav active="settings" />
    </SafeAreaView>
  );
};

export default SettingsPresetScreen;
