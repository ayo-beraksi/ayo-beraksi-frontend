import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/ui/bottom-nav";
import * as deviceService from "@/services/device";

const SettingsDetailScreen: React.FC = () => {
  const router = useRouter();
  const { deviceId } = useLocalSearchParams<{ deviceId?: string }>();

  const deviceName = deviceId ?? "Perangkat";

  // ─── Delete device state ──────────────────────────────────
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [deletePin, setDeletePin] = React.useState("");
  const [deleteLoading, setDeleteLoading] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const handleDeleteDevice = async () => {
    if (!deviceId) return;
    if (!deletePin.trim()) {
      setDeleteError("Masukkan PIN perangkat");
      return;
    }

    setDeleteLoading(true);
    setDeleteError(null);

    try {
      await deviceService.forgetDevice({
        deviceCode: deviceId,
        pin: deletePin.trim(),
      });

      setShowDeleteModal(false);
      setDeletePin("");

      // Navigate back to settings list (root)
      Alert.alert("Berhasil", "Perangkat berhasil dihapus.", [
        {
          text: "OK",
          onPress: () => router.replace("/(tabs)/settings" as never),
        },
      ]);
    } catch (e: any) {
      const msg =
        (e?.data as any)?.error ?? e?.message ?? "Gagal menghapus perangkat";
      setDeleteError(msg);
    } finally {
      setDeleteLoading(false);
    }
  };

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
              <Text className="text-[11px] font-semibold text-black">24°C</Text>
            </View>

            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[11px] text-[#6B7280]">
                Target Kelembaban
              </Text>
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
              <Text className="text-[11px] text-[#6B7280]">
                Ubah Preset Jamur
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
            </Pressable>

            <Pressable className="mb-3 flex-row items-center justify-between rounded-2xl bg-white px-3 py-2">
              <Text className="text-[11px] text-[#6B7280]">
                Hubungkan Ulang Bluetooth
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setDeleteError(null);
                setDeletePin("");
                setShowDeleteModal(true);
              }}
              className="mt-1 flex-row items-center justify-between rounded-2xl border border-[#F97373] bg-[#FEF2F2] px-3 py-2"
            >
              <Text className="text-[11px] font-semibold text-[#DC2626]">
                Hapus Perangkat
              </Text>
              <Ionicons name="trash-outline" size={16} color="#DC2626" />
            </Pressable>
          </View>
        </ScrollView>
      </View>

      <BottomNav active="settings" />

      {/* ─── Delete Confirmation Modal ────────────────────── */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => !deleteLoading && setShowDeleteModal(false)}
      >
        <Pressable
          onPress={() => !deleteLoading && setShowDeleteModal(false)}
          className="flex-1 items-center justify-center bg-black/50 px-6"
        >
          <Pressable
            onPress={() => {}}
            className="w-full rounded-3xl bg-white p-5"
          >
            {/* Icon */}
            <View className="mb-3 items-center">
              <View className="h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2]">
                <Ionicons name="warning" size={28} color="#DC2626" />
              </View>
            </View>

            <Text className="mb-1 text-center text-sm font-bold text-black">
              Hapus Perangkat?
            </Text>
            <Text className="mb-4 text-center text-xs text-[#6B7280]">
              Perangkat{" "}
              <Text className="font-semibold text-black">{deviceId}</Text> akan
              dilepas dari akun Anda. Perangkat dapat didaftarkan ulang oleh
              pengguna lain.
            </Text>

            {/* PIN input */}
            <Text className="mb-1 text-[10px] font-medium text-[#6B7280]">
              Masukkan PIN Perangkat
            </Text>
            <TextInput
              value={deletePin}
              onChangeText={(t) => {
                setDeletePin(t);
                setDeleteError(null);
              }}
              placeholder="PIN perangkat"
              placeholderTextColor="#D1D5DB"
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
              editable={!deleteLoading}
              className="mb-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-xs text-black"
            />

            {/* Error */}
            {deleteError && (
              <View className="mb-3 flex-row items-start rounded-xl bg-[#FEF2F2] p-3">
                <Ionicons name="alert-circle" size={14} color="#DC2626" />
                <Text className="ml-2 flex-1 text-[11px] text-[#DC2626]">
                  {deleteError}
                </Text>
              </View>
            )}

            {/* Actions */}
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
                className="flex-1 items-center rounded-2xl bg-[#F3F4F6] py-3"
              >
                <Text className="text-xs font-semibold text-[#374151]">
                  Batal
                </Text>
              </Pressable>
              <Pressable
                onPress={handleDeleteDevice}
                disabled={deleteLoading}
                className="flex-1 flex-row items-center justify-center rounded-2xl bg-[#DC2626] py-3"
              >
                {deleteLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="trash" size={14} color="#fff" />
                    <Text className="ml-1 text-xs font-semibold text-white">
                      Hapus
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

export default SettingsDetailScreen;
