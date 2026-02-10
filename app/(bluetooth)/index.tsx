import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BorderedButton from "@/components/bordered-button";
import GradientButton from "@/components/button";
import { useBluetooth } from "@/state/bluetooth";

export default function BluetoothScreen() {
  const router = useRouter();
  const {
    isScanning,
    devices,
    pairedDevices,
    connectedDevice,
    error,
    isBluetoothEnabled,
    startScan,
    stopScan,
    getPairedDevices,
    connectToDevice,
    disconnectFromDevice,
    enableBluetooth,
  } = useBluetooth();

  const [connectingAddress, setConnectingAddress] = useState<string | null>(
    null,
  );

  // Load paired devices on mount
  useEffect(() => {
    if (isBluetoothEnabled) {
      getPairedDevices();
    }
  }, [isBluetoothEnabled, getPairedDevices]);

  // Tap device → connect → auto-navigate to wifi-setup
  const handleDeviceTap = useCallback(
    async (address: string) => {
      if (connectingAddress) return;
      setConnectingAddress(address);
      try {
        const device = await connectToDevice(address);
        if (device) {
          router.push("/(bluetooth)/wifi-setup" as never);
        }
      } finally {
        setConnectingAddress(null);
      }
    },
    [connectToDevice, connectingAddress, router],
  );

  // All devices merged (paired first, then discovered not already in paired list)
  const pairedAddresses = new Set(pairedDevices.map((d) => d.address));
  const discoveredOnly = devices.filter((d) => !pairedAddresses.has(d.address));

  const renderDeviceItem = (item: (typeof devices)[0], badge?: string) => {
    const isConnecting = connectingAddress === item.address;
    const isConnected = connectedDevice?.address === item.address;

    return (
      <TouchableOpacity
        key={item.address}
        onPress={() =>
          isConnected
            ? router.push("/(bluetooth)/wifi-setup" as never)
            : handleDeviceTap(item.address)
        }
        disabled={isConnecting}
        activeOpacity={0.7}
        className={`mb-2 rounded-2xl px-4 py-4 flex-row items-center ${
          isConnected ? "bg-green-50 border border-[#00BF63]" : "bg-gray-50"
        }`}
      >
        <View className="h-10 w-10 items-center justify-center rounded-full bg-white border border-gray-200">
          <Ionicons
            name="bluetooth"
            size={20}
            color={isConnected ? "#00BF63" : "#6B7280"}
          />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-sm font-semibold text-gray-800">
            {item.name ?? "Tanpa nama"}
          </Text>
          <Text className="text-[10px] text-gray-400 mt-0.5">
            {item.address}
          </Text>
          {badge && (
            <View className="mt-1 self-start rounded-full bg-blue-100 px-2 py-0.5">
              <Text className="text-[9px] font-medium text-blue-600">
                {badge}
              </Text>
            </View>
          )}
        </View>
        {isConnecting ? (
          <ActivityIndicator size="small" color="#00BF63" />
        ) : isConnected ? (
          <Ionicons name="checkmark-circle" size={22} color="#00BF63" />
        ) : (
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-4 pb-6">
        {/* Header */}
        <View className="mb-4 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="-ml-2 rounded-full p-2"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={24} color="#111827" />
          </Pressable>
          <Text className="flex-1 text-center text-sm font-medium text-black">
            Hubungkan Perangkat
          </Text>
          <View className="w-8" />
        </View>

        {/* BT Off Banner */}
        {!isBluetoothEnabled && (
          <Pressable
            onPress={enableBluetooth}
            className="mb-4 rounded-2xl bg-red-50 px-4 py-3 flex-row items-center"
          >
            <Ionicons name="bluetooth-outline" size={20} color="#DC2626" />
            <Text className="ml-3 flex-1 text-xs text-red-700">
              Bluetooth OFF. Ketuk untuk menyalakan.
            </Text>
          </Pressable>
        )}

        {/* Error */}
        {error && (
          <View className="mb-4 rounded-2xl bg-red-50 px-4 py-3">
            <Text className="text-xs text-red-700">{error}</Text>
          </View>
        )}

        {/* Connected Device */}
        {connectedDevice && (
          <View className="mb-4 rounded-2xl bg-green-50 border border-[#D1FAE5] px-4 py-3">
            <View className="flex-row items-center">
              <Ionicons name="checkmark-circle" size={20} color="#00BF63" />
              <View className="ml-3 flex-1">
                <Text className="text-sm font-semibold text-green-800">
                  Terhubung ke {connectedDevice.name ?? "Perangkat"}
                </Text>
                <Text className="text-[10px] text-green-600">
                  {connectedDevice.address}
                </Text>
              </View>
              <Pressable onPress={disconnectFromDevice} hitSlop={8}>
                <Ionicons name="close-circle" size={22} color="#DC2626" />
              </Pressable>
            </View>
            <View className="mt-3">
              <GradientButton
                title="Lanjutkan Setup WiFi"
                onPress={() => router.push("/(bluetooth)/wifi-setup" as never)}
              />
            </View>
          </View>
        )}

        {/* Instruction */}
        {!connectedDevice && (
          <View className="mb-4 items-center">
            <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-[#E6FAF1]">
              <Ionicons name="bluetooth" size={28} color="#00BF63" />
            </View>
            <Text className="text-base font-semibold text-black">
              Cari Perangkat MOGI
            </Text>
            <Text className="mt-1 text-center text-xs text-[#6B7280]">
              Ketuk perangkat untuk menghubungkan, lalu lanjut ke setup WiFi dan
              registrasi.
            </Text>
          </View>
        )}

        {/* Scan Controls */}
        <View className="mb-3 flex-row gap-3">
          <View className="flex-1">
            <GradientButton
              title={isScanning ? "Stop Scan" : "Scan Perangkat"}
              onPress={isScanning ? stopScan : startScan}
              disabled={!isBluetoothEnabled}
              className="w-full mx-0"
            />
          </View>
          <View className="flex-1">
            <BorderedButton
              title="Refresh Paired"
              onPress={getPairedDevices}
              disabled={!isBluetoothEnabled}
              className="w-full mx-0"
            />
          </View>
        </View>

        {isScanning && (
          <View className="mb-3 flex-row items-center justify-center">
            <ActivityIndicator size="small" color="#00BF63" />
            <Text className="ml-2 text-xs text-[#6B7280]">
              Mencari perangkat...
            </Text>
          </View>
        )}

        {/* Paired Devices */}
        {pairedDevices.length > 0 && (
          <>
            <Text className="mb-2 text-xs font-medium text-[#6B7280] uppercase">
              Perangkat Tersimpan
            </Text>
            <FlatList
              data={pairedDevices}
              keyExtractor={(item) => item.address}
              renderItem={({ item }) => renderDeviceItem(item, "Paired")}
              scrollEnabled={false}
              className="mb-3"
            />
          </>
        )}

        {/* Discovered Devices */}
        <Text className="mb-2 text-xs font-medium text-[#6B7280] uppercase">
          Perangkat Ditemukan ({discoveredOnly.length})
        </Text>
        <FlatList
          data={discoveredOnly}
          keyExtractor={(item) => item.address}
          renderItem={({ item }) => renderDeviceItem(item)}
          ListEmptyComponent={
            <View className="items-center py-8">
              <Ionicons name="search-outline" size={32} color="#D1D5DB" />
              <Text className="mt-2 text-xs text-[#9CA3AF]">
                {isScanning
                  ? "Mencari..."
                  : 'Ketuk "Scan Perangkat" untuk mulai'}
              </Text>
            </View>
          }
          className="flex-1"
        />
      </View>
    </SafeAreaView>
  );
}
