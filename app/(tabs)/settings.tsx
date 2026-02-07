import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";
import * as deviceService from "@/services/device";
import { useAuth } from "@/state/auth";

const SettingsScreen: React.FC = () => {
  const router = useRouter();
  const { signOut } = useAuth();
  const [devices, setDevices] = React.useState<deviceService.Device[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const myDevices = await deviceService.getMyDevices();
      if (!cancelled) setDevices(myDevices);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDevicePress = (device: deviceService.Device) => {
    router.push({
      pathname: "/(tabs)/settings-detail",
      params: { deviceId: device.deviceCode },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5F6FA]">
      <View className="flex-1 px-5 pb-6">
        <View className="mb-3 mt-3 flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-black">Pengaturan</Text>

          <Pressable
            onPress={async () => {
              await signOut();
              router.replace("/(auth)" as never);
            }}
            className="h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <Ionicons name="log-out-outline" size={18} color="#111827" />
          </Pressable>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {devices.map((device) => (
            <Pressable
              key={device.deviceCode}
              onPress={() => handleDevicePress(device)}
              className="mb-3 rounded-3xl bg-white p-4 shadow-sm"
            >
              <View className="mb-2 flex-row items-center justify-between">
                <View>
                  <Text className="text-[12px] font-semibold text-black">
                    {device.name ?? device.deviceCode}
                  </Text>
                  <Text className="text-[11px] text-[#6B7280]">Jamur</Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
              </View>

              <View className="flex-row flex-wrap gap-2">
                <View className="rounded-full bg-[#E7F5FF] px-3 py-1">
                  <Text className="text-[11px] text-[#0284C7]">Mode</Text>
                </View>

                <View className="rounded-full bg-[#F3E8FF] px-3 py-1">
                  <Text className="text-[11px] text-[#7C3AED]">Fase</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <BottomNav
        active="settings"
        onCenterPress={() => router.push("/(tabs)/prediction" as never)}
      />
    </SafeAreaView>
  );
};

export default SettingsScreen;
