import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";

type DeviceItem = {
  id: string;
  name: string;
  crop: string;
  mode: string;
  phase: string;
};

const DEVICES: DeviceItem[] = [
  {
    id: "fungisense-pro",
    name: "FungiSense Pro",
    crop: "Jamur Tiram",
    mode: "Mode Otomatis",
    phase: "Fase: Inokulasi",
  },
  {
    id: "iot-monitor-v2",
    name: "IoT Monitor V2",
    crop: "Jamur Kuping",
    mode: "Mode Otomatis",
    phase: "Fase: Inokulasi",
  },
];

const HistoryScreen: React.FC = () => {
  const router = useRouter();

  const handleDevicePress = (device: DeviceItem) => {
    router.push({
      pathname: "/(tabs)/history-detail",
      params: { deviceId: device.id },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5F6FA]">
      <View className="flex-1 px-5 pb-6">
        <View className="mb-3 mt-3 flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-black">Riwayat Log</Text>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {DEVICES.map((device) => (
            <Pressable
              key={device.id}
              onPress={() => handleDevicePress(device)}
              className="mb-3 rounded-3xl bg-white p-4 shadow-sm"
            >
              <View className="mb-2 flex-row items-center justify-between">
                <View>
                  <Text className="text-[12px] font-semibold text-black">
                    {device.name}
                  </Text>
                  <Text className="text-[11px] text-[#6B7280]">
                    {device.crop}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color="#9CA3AF"
                />
              </View>

              <View className="flex-row flex-wrap gap-2">
                <View className="rounded-full bg-[#E7F5FF] px-3 py-1">
                  <Text className="text-[11px] text-[#0284C7]">
                    {device.mode}
                  </Text>
                </View>

                <View className="rounded-full bg-[#F3E8FF] px-3 py-1">
                  <Text className="text-[11px] text-[#7C3AED]">
                    {device.phase}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <BottomNav active="history" />
    </SafeAreaView>
  );
};

export default HistoryScreen;
