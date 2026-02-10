import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    RefreshControl,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BorderedButton from "@/components/bordered-button";
import GradientButton from "@/components/button";
import useWifiScan, { WifiNetwork } from "@/hooks/use-wifi-scan";
import { useBluetooth } from "@/state/bluetooth";

export default function WifiSetupScreen() {
  const router = useRouter();
  const { connectedDevice, sendData, disconnectFromDevice } = useBluetooth();
  const {
    isScanning,
    networks,
    error: wifiError,
    scanWifi,
    clearError,
  } = useWifiScan();

  const [selectedNetwork, setSelectedNetwork] = useState<WifiNetwork | null>(
    null,
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );
  const [sendMessage, setSendMessage] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Scan WiFi on mount
  useEffect(() => {
    scanWifi();
  }, [scanWifi]);

  // Signal strength indicator
  const getSignalIcon = (level: number) => {
    if (level >= -50) return "wifi";
    if (level >= -70) return "wifi";
    return "wifi-outline";
  };

  const getSignalColor = (level: number) => {
    if (level >= -50) return "#00BF63"; // Strong
    if (level >= -70) return "#FFA500"; // Medium
    return "#999"; // Weak
  };

  const handleSelectNetwork = (network: WifiNetwork) => {
    setSelectedNetwork(network);
    setPassword("");
    setSendStatus("idle");
    setSendMessage("");
    setShowPasswordModal(true);
  };

  const handleSendCredentials = useCallback(async () => {
    if (!selectedNetwork) return;
    if (!connectedDevice) {
      setSendStatus("error");
      setSendMessage(
        "Tidak ada perangkat terhubung. Kembali dan hubungkan dulu.",
      );
      return;
    }

    setIsSending(true);
    setSendStatus("idle");

    try {
      // Prepare JSON payload as expected by ESP32
      const payload = JSON.stringify({
        ssid: selectedNetwork.SSID,
        password: password,
      });

      console.log("Sending WiFi credentials:", payload);

      const success = await sendData(payload + "\n");

      if (success) {
        setSendStatus("success");
        setSendMessage(
          `Berhasil mengirim kredensial WiFi "${selectedNetwork.SSID}" ke ${connectedDevice.name || "perangkat"}.`,
        );
        setShowPasswordModal(false);
        setSelectedNetwork(null);
        setPassword("");

        // Navigate to device registration after short delay
        setTimeout(() => {
          router.push("/(bluetooth)/device-register" as never);
        }, 1200);
      } else {
        setSendStatus("error");
        setSendMessage("Gagal mengirim. Coba lagi.");
      }
    } catch (err: any) {
      console.error("Send credentials error:", err);
      setSendStatus("error");
      setSendMessage(err?.message ?? "Terjadi kesalahan saat mengirim.");
    } finally {
      setIsSending(false);
    }
  }, [selectedNetwork, password, connectedDevice, sendData, router]);

  const handleManualEntry = () => {
    setSelectedNetwork({
      SSID: "",
      BSSID: "",
      capabilities: "",
      frequency: 0,
      level: -50,
      timestamp: Date.now(),
    });
    setPassword("");
    setShowPasswordModal(true);
  };

  const renderNetworkItem = ({ item }: { item: WifiNetwork }) => (
    <TouchableOpacity
      onPress={() => handleSelectNetwork(item)}
      className="flex-row items-center justify-between rounded-2xl bg-gray-50 px-4 py-4 mb-2"
      activeOpacity={0.7}
    >
      <View className="flex-1 flex-row items-center">
        <Ionicons
          name={getSignalIcon(item.level)}
          size={22}
          color={getSignalColor(item.level)}
        />
        <View className="ml-3 flex-1">
          <Text
            className="text-base font-medium text-gray-800"
            numberOfLines={1}
          >
            {item.SSID}
          </Text>
          <Text className="text-xs text-gray-500 mt-0.5">
            {item.level >= -50
              ? "Sinyal kuat"
              : item.level >= -70
                ? "Sinyal sedang"
                : "Sinyal lemah"}
            {item.capabilities.includes("WPA") ? " • Dilindungi" : " • Terbuka"}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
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
            <Text className="flex-1 text-center text-xs font-medium text-secondary">
              Atur WiFi
            </Text>
            <View className="w-6" />
          </View>

          {/* Device Status */}
          {connectedDevice ? (
            <View className="mb-4 rounded-2xl bg-green-50 px-4 py-3 flex-row items-center">
              <Ionicons name="bluetooth" size={20} color="#00BF63" />
              <View className="ml-3 flex-1">
                <Text className="text-sm font-medium text-green-800">
                  Terhubung ke {connectedDevice.name || "Perangkat"}
                </Text>
                <Text className="text-xs text-green-600">
                  {connectedDevice.address}
                </Text>
              </View>
              <Pressable onPress={disconnectFromDevice} hitSlop={8}>
                <Ionicons name="close-circle" size={24} color="#DC2626" />
              </Pressable>
            </View>
          ) : (
            <View className="mb-4 rounded-2xl bg-red-50 px-4 py-3 flex-row items-center">
              <Ionicons name="warning" size={20} color="#DC2626" />
              <Text className="ml-3 text-sm text-red-700">
                Tidak ada perangkat terhubung
              </Text>
            </View>
          )}

          {/* Title */}
          <View className="mb-4">
            <Text className="text-lg font-semibold text-primary-green text-center">
              Pilih Jaringan WiFi
            </Text>
            <Text className="mt-1 text-xs text-secondary text-center">
              Pilih jaringan WiFi untuk menghubungkan perangkat Anda
            </Text>
          </View>

          {/* Success Message */}
          {sendStatus === "success" && (
            <View className="mb-4 rounded-2xl bg-green-50 px-4 py-3">
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#00BF63" />
                <Text className="ml-2 text-sm font-medium text-green-800">
                  Berhasil!
                </Text>
              </View>
              <Text className="mt-1 text-xs text-green-700">{sendMessage}</Text>
            </View>
          )}

          {/* Error Message */}
          {(wifiError || sendStatus === "error") && (
            <View className="mb-4 rounded-2xl bg-red-50 px-4 py-3">
              <Text className="text-xs font-medium text-red-700">
                {wifiError || sendMessage}
              </Text>
              <Pressable onPress={clearError} className="mt-2">
                <Text className="text-xs text-red-500 underline">Tutup</Text>
              </Pressable>
            </View>
          )}

          {/* WiFi Networks List */}
          <View className="flex-1">
            {isScanning ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color="#00BF63" />
                <Text className="mt-4 text-sm text-gray-500">
                  Mencari jaringan WiFi...
                </Text>
              </View>
            ) : (
              <FlatList
                data={networks}
                keyExtractor={(item) => item.BSSID || item.SSID}
                renderItem={renderNetworkItem}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={isScanning}
                    onRefresh={scanWifi}
                    colors={["#00BF63"]}
                    tintColor="#00BF63"
                  />
                }
                ListEmptyComponent={
                  <View className="flex-1 items-center justify-center py-12">
                    <Ionicons name="wifi-outline" size={48} color="#9CA3AF" />
                    <Text className="mt-4 text-sm text-gray-500 text-center">
                      Tidak ada jaringan WiFi ditemukan.{"\n"}
                      Tarik ke bawah untuk refresh.
                    </Text>
                  </View>
                }
                ListHeaderComponent={
                  <Text className="text-xs font-medium text-gray-500 mb-2 uppercase">
                    Jaringan Tersedia ({networks.length})
                  </Text>
                }
              />
            )}
          </View>

          {/* Bottom Buttons */}
          <View className="mt-4 gap-3">
            <GradientButton
              title="Scan Ulang"
              onPress={scanWifi}
              disabled={isScanning}
            />
            <BorderedButton
              title="Masukkan SSID Manual"
              onPress={handleManualEntry}
              disabled={!connectedDevice}
            />
          </View>
        </View>

        {/* Password Modal */}
        <Modal
          visible={showPasswordModal}
          animationType="slide"
          transparent
          onRequestClose={() => setShowPasswordModal(false)}
        >
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <Pressable
              className="flex-1 bg-black/50 justify-end"
              onPress={() => setShowPasswordModal(false)}
            >
              <Pressable
                className="bg-white rounded-t-3xl p-6"
                onPress={(e) => e.stopPropagation()}
              >
              <View className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />

              <Text className="text-lg font-semibold text-center text-gray-800 mb-2">
                {selectedNetwork?.SSID
                  ? `Hubungkan ke "${selectedNetwork.SSID}"`
                  : "Masukkan Kredensial WiFi"}
              </Text>

              <Text className="text-xs text-center text-gray-500 mb-6">
                Masukkan password WiFi untuk menghubungkan perangkat
              </Text>

              {/* Manual SSID Input (if empty) */}
              {selectedNetwork && !selectedNetwork.SSID && (
                <>
                  <Text className="mb-2 text-xs font-medium text-secondary">
                    Nama WiFi (SSID)
                  </Text>
                  <View className="mb-4 rounded-2xl border border-gray-300 px-4 py-3">
                    <TextInput
                      placeholder="Masukkan nama WiFi"
                      value={selectedNetwork.SSID}
                      onChangeText={(text) =>
                        setSelectedNetwork((prev) =>
                          prev ? { ...prev, SSID: text } : prev,
                        )
                      }
                      className="text-sm text-black"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                    />
                  </View>
                </>
              )}

              {/* Password Input */}
              <Text className="mb-2 text-xs font-medium text-secondary">
                Password WiFi
              </Text>
              <View className="rounded-2xl border border-gray-300 px-4 py-3 flex-row items-center">
                <TextInput
                  placeholder="Masukkan password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  className="flex-1 text-sm text-black"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color="#9CA3AF"
                  />
                </Pressable>
              </View>

              {/* Send Status */}
              {isSending && (
                <View className="mt-4 flex-row items-center justify-center">
                  <ActivityIndicator size="small" color="#00BF63" />
                  <Text className="ml-2 text-sm text-gray-500">
                    Mengirim...
                  </Text>
                </View>
              )}

              {sendStatus === "error" && (
                <View className="mt-4 rounded-2xl bg-red-50 px-4 py-3">
                  <Text className="text-xs font-medium text-red-700">
                    {sendMessage}
                  </Text>
                </View>
              )}

              {/* Modal Buttons */}
              <View className="mt-6 gap-3">
                <GradientButton
                  title={isSending ? "Mengirim..." : "Kirim ke Perangkat"}
                  onPress={handleSendCredentials}
                  disabled={isSending || !connectedDevice || !password}
                />
                <BorderedButton
                  title="Batal"
                  onPress={() => {
                    setShowPasswordModal(false);
                    setSelectedNetwork(null);
                    setPassword("");
                    setSendStatus("idle");
                  }}
                />
              </View>

              <View className="h-6" />
              </Pressable>
            </Pressable>
          </KeyboardAvoidingView>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
