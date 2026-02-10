import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import WifiManager from "react-native-wifi-reborn";

import GradientButton from "@/components/button";
import * as deviceService from "@/services/device";
import { useAuth } from "@/state/auth";
import { useBluetooth } from "@/state/bluetooth";

type Step =
  | "scan"
  | "connecting"
  | "sending"
  | "disconnecting"
  | "unpair"
  | "wifi"
  | "api"
  | "done"
  | "error";

export default function ForgetResetScreen() {
  const router = useRouter();
  const { deviceId, pin } = useLocalSearchParams<{
    deviceId?: string;
    pin?: string;
  }>();
  const { signOut } = useAuth();
  const {
    isScanning,
    devices,
    pairedDevices,
    connectedDevice,
    error: btError,
    isBluetoothEnabled,
    startScan,
    stopScan,
    getPairedDevices,
    connectToDevice,
    disconnectFromDevice,
    sendData,
    enableBluetooth,
  } = useBluetooth();

  const [step, setStep] = useState<Step>("scan");
  const [stepMessage, setStepMessage] = useState(
    "Cari dan hubungkan ke perangkat MOGI Anda",
  );
  const [connectingAddress, setConnectingAddress] = useState<string | null>(
    null,
  );
  const [targetAddress, setTargetAddress] = useState<string | null>(null);
  const sentRef = useRef(false);

  // Load paired devices on mount
  useEffect(() => {
    if (isBluetoothEnabled) {
      getPairedDevices();
    }
  }, [isBluetoothEnabled, getPairedDevices]);

  // When device connects, automatically run the forget flow
  useEffect(() => {
    if (!connectedDevice || sentRef.current) return;
    sentRef.current = true;
    setTargetAddress(connectedDevice.address);
    runForgetFlow(connectedDevice.address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectedDevice]);

  const runForgetFlow = useCallback(
    async (btAddr: string) => {
      try {
        // Step 1: Send FORGET_DEVICE
        setStep("sending");
        setStepMessage("Mengirim perintah FORGET_DEVICE ke ESP32...");
        await sendData("FORGET_DEVICE\n");

        // Wait for ESP32 to process nvs_flash_erase + restart
        await new Promise((r) => setTimeout(r, 1200));

        // Step 2: Disconnect BT
        setStep("disconnecting");
        setStepMessage("Memutuskan koneksi Bluetooth...");
        try {
          await disconnectFromDevice();
        } catch {
          // device already restarted
        }

        // Step 3: Unpair BT
        setStep("unpair");
        setStepMessage("Menghapus pairing Bluetooth...");
        try {
          const RNBluetoothClassic =
            require("react-native-bluetooth-classic").default;
          await RNBluetoothClassic.unpairDevice(btAddr);
          await getPairedDevices();
        } catch {
          // non-blocking
        }

        // Step 4: Disconnect WiFi
        setStep("wifi");
        setStepMessage("Menghapus koneksi WiFi...");
        try {
          const ssid = await WifiManager.getCurrentWifiSSID();
          if (ssid) {
            await WifiManager.isRemoveWifiNetwork(ssid);
          }
          await WifiManager.disconnect();
        } catch {
          try {
            await WifiManager.disconnect();
          } catch {
            /* ignore */
          }
        }

        // Step 5: Call backend API to release ownership
        if (deviceId && pin) {
          setStep("api");
          setStepMessage("Menghapus perangkat dari akun...");
          await deviceService.forgetDevice({
            deviceCode: deviceId,
            pin: pin.trim(),
          });
        }

        // Done!
        setStep("done");
        setStepMessage("Perangkat berhasil di-reset dan dihapus!");

        Alert.alert(
          "Berhasil",
          "ESP32 telah di-factory reset (NVS dihapus), Bluetooth di-unpair, dan perangkat dilepas dari akun. Anda akan keluar.",
          [
            {
              text: "OK",
              onPress: async () => {
                await signOut();
                router.replace("/(auth)" as never);
              },
            },
          ],
        );
      } catch (e: any) {
        const msg =
          (e?.data as any)?.error ?? e?.message ?? "Gagal menghapus perangkat";
        setStep("error");
        setStepMessage(msg);
      }
    },
    [
      sendData,
      disconnectFromDevice,
      getPairedDevices,
      deviceId,
      pin,
      signOut,
      router,
    ],
  );

  // Handle device tap — connect to it
  const handleDeviceTap = useCallback(
    async (address: string) => {
      if (connectingAddress) return;
      setConnectingAddress(address);
      setStep("connecting");
      setStepMessage("Menghubungkan ke perangkat...");
      try {
        await connectToDevice(address);
        // useEffect on connectedDevice will trigger runForgetFlow
      } catch {
        setStep("error");
        setStepMessage("Gagal terhubung ke perangkat. Coba lagi.");
        sentRef.current = false;
      } finally {
        setConnectingAddress(null);
      }
    },
    [connectToDevice, connectingAddress],
  );

  // Merged device list (paired first)
  const pairedAddresses = new Set(pairedDevices.map((d) => d.address));
  const discoveredOnly = devices.filter((d) => !pairedAddresses.has(d.address));

  const isProcessing = [
    "connecting",
    "sending",
    "disconnecting",
    "unpair",
    "wifi",
    "api",
  ].includes(step);

  const renderDeviceItem = (item: (typeof devices)[0], badge?: string) => {
    const isConnecting = connectingAddress === item.address;
    const isConnected = connectedDevice?.address === item.address;

    return (
      <TouchableOpacity
        key={item.address}
        onPress={() => handleDeviceTap(item.address)}
        disabled={isConnecting || isProcessing}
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

  // Step indicator appearance
  const stepColor =
    step === "error"
      ? { bg: "bg-red-50", text: "text-red-700", icon: "#DC2626" }
      : step === "done"
        ? { bg: "bg-green-50", text: "text-green-700", icon: "#16A34A" }
        : { bg: "bg-blue-50", text: "text-blue-700", icon: "#3B82F6" };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-4 pb-6">
        {/* Header */}
        <View className="mb-4 flex-row items-center">
          <Pressable
            onPress={() => !isProcessing && router.back()}
            className="-ml-2 rounded-full p-2"
            hitSlop={8}
            disabled={isProcessing}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={isProcessing ? "#D1D5DB" : "#111827"}
            />
          </Pressable>
          <Text className="flex-1 text-center text-sm font-medium text-black">
            Reset & Hapus Perangkat
          </Text>
          <View className="w-8" />
        </View>

        {/* Status Banner */}
        <View
          className={`mb-4 rounded-2xl px-4 py-3 flex-row items-center ${stepColor.bg}`}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color={stepColor.icon} />
          ) : step === "done" ? (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={stepColor.icon}
            />
          ) : step === "error" ? (
            <Ionicons name="alert-circle" size={20} color={stepColor.icon} />
          ) : (
            <Ionicons
              name="information-circle"
              size={20}
              color={stepColor.icon}
            />
          )}
          <Text className={`ml-3 flex-1 text-xs ${stepColor.text}`}>
            {stepMessage}
          </Text>
        </View>

        {/* BT Off */}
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

        {/* Error banner */}
        {btError && (
          <View className="mb-4 rounded-2xl bg-red-50 px-4 py-3">
            <Text className="text-xs text-red-700">{btError}</Text>
          </View>
        )}

        {/* Instruction when scanning */}
        {step === "scan" && !connectedDevice && (
          <View className="mb-4 items-center">
            <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-[#FEE2E2]">
              <Ionicons name="trash" size={28} color="#DC2626" />
            </View>
            <Text className="text-base font-semibold text-black">
              Hubungkan ke Perangkat
            </Text>
            <Text className="mt-1 text-center text-xs text-[#6B7280]">
              Pilih perangkat MOGI yang ingin di-reset. Setelah terhubung,
              perintah reset akan dikirim otomatis.
            </Text>
          </View>
        )}

        {/* Scan Controls */}
        {(step === "scan" || step === "error") && (
          <View className="mb-3 flex-row gap-3">
            <View className="flex-1">
              <GradientButton
                title={isScanning ? "Stop Scan" : "Scan Perangkat"}
                onPress={isScanning ? stopScan : startScan}
                disabled={!isBluetoothEnabled || isProcessing}
              />
            </View>
          </View>
        )}

        {isScanning && (
          <View className="mb-3 flex-row items-center justify-center">
            <ActivityIndicator size="small" color="#00BF63" />
            <Text className="ml-2 text-xs text-[#6B7280]">
              Mencari perangkat...
            </Text>
          </View>
        )}

        {/* Retry button on error */}
        {step === "error" && targetAddress && (
          <Pressable
            onPress={() => {
              sentRef.current = false;
              handleDeviceTap(targetAddress);
            }}
            className="mb-3 rounded-2xl bg-[#FEE2E2] px-4 py-3 items-center"
          >
            <Text className="text-xs font-semibold text-[#DC2626]">
              Coba Ulangi
            </Text>
          </Pressable>
        )}

        {/* Device list — only when in scan/error mode */}
        {(step === "scan" || step === "error") && (
          <>
            {/* Paired */}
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

            {/* Discovered */}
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
          </>
        )}

        {/* Processing view — show steps progress */}
        {isProcessing && (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#DC2626" />
            <Text className="mt-4 text-sm font-semibold text-gray-800">
              Sedang mereset perangkat...
            </Text>
            <Text className="mt-1 text-xs text-gray-500">
              Jangan tutup halaman ini.
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
