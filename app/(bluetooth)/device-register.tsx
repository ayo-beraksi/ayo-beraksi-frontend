import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BorderedButton from "@/components/bordered-button";
import GradientButton from "@/components/button";
import { ApiError } from "@/services/api";
import * as deviceService from "@/services/device";
import { useBluetooth } from "@/state/bluetooth";

type Step = "checking" | "register" | "provisioning" | "success" | "error";

export default function DeviceRegisterScreen() {
  const router = useRouter();
  const { connectedDevice, sendData } = useBluetooth();

  // Device code = nama Bluetooth device (e.g. "MOGI-005")
  const deviceCode = connectedDevice?.name ?? "";

  /* ── form state ──────────────────────────────────────── */
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);

  /* ── flow state ──────────────────────────────────────── */
  const [step, setStep] = useState<Step>("checking");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] =
    useState<deviceService.DeviceStatus | null>(null);
  const [createdApiKey, setCreatedApiKey] = useState<string | null>(null);

  const [provisionOk, setProvisionOk] = useState<boolean | null>(null);
  const [provisionError, setProvisionError] = useState<string | null>(null);

  /* ── Auto-check device status on mount ───────────────── */
  const checkDeviceStatus = useCallback(async () => {
    if (!deviceCode) {
      setError("Tidak ada perangkat terhubung.");
      setStep("error");
      return;
    }

    setStep("checking");
    setError(null);

    try {
      const status = await deviceService.checkDeviceStatus(deviceCode);
      setStatusInfo(status);

      if (!status.exists) {
        setError(
          `Perangkat "${deviceCode}" tidak ditemukan di server. Pastikan perangkat sudah didaftarkan oleh admin.`,
        );
        setStep("error");
        return;
      }

      if (status.hasOwner) {
        const ownerName = (status as any)?.ownerName;
        setError(
          ownerName
            ? `Perangkat sudah dimiliki oleh ${ownerName}.`
            : "Perangkat sudah dimiliki oleh user lain.",
        );
        setStep("error");
        return;
      }

      // Device available — go to PIN creation
      setStep("register");
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : "Gagal memeriksa status perangkat.",
      );
      setStep("error");
    }
  }, [deviceCode]);

  useEffect(() => {
    checkDeviceStatus();
  }, [checkDeviceStatus]);

  /* ── Register (claim) device ─────────────────────────── */
  const handleRegister = async () => {
    const p = pin.trim();
    const cp = confirmPin.trim();

    if (!p) {
      setError("Masukkan PIN untuk perangkat.");
      return;
    }
    if (p.length < 4 || p.length > 6) {
      setError("PIN harus 4-6 digit angka.");
      return;
    }
    if (!/^\d+$/.test(p)) {
      setError("PIN hanya boleh berisi angka.");
      return;
    }
    if (p !== cp) {
      setError("Konfirmasi PIN tidak cocok.");
      return;
    }

    setError(null);
    setProvisionOk(null);
    setProvisionError(null);
    setIsLoading(true);

    try {
      const result = await deviceService.registerDevice({
        deviceCode,
        pin: p,
      });

      // Prefer API key returned by /api/device/register (if backend auto-generates one).
      // Fallback: generate via /api/device/api-key/generate (authorized endpoint).
      let apiKey = result.apiKey?.apiKey ?? null;
      if (!apiKey) {
        const generated = await deviceService.generateDeviceApiKey({
          deviceCode,
          keyName: "Arduino ESP32",
        });
        apiKey = generated.apiKey;
      }
      setCreatedApiKey(apiKey);

      if (!apiKey) {
        setProvisionOk(false);
        setProvisionError(
          "API key tidak dibuat oleh server. Coba ulang atau generate manual dari backend.",
        );
        setStep("success");
        return;
      }

      if (!connectedDevice) {
        setProvisionOk(false);
        setProvisionError(
          "Bluetooth tidak terhubung saat provisioning. Hubungkan ulang lalu kirim ulang API key.",
        );
        setStep("success");
        return;
      }

      setStep("provisioning");
      const ok = await sendApiKeyToDevice(apiKey);
      setProvisionOk(ok);
      setProvisionError(ok ? null : "Gagal mengirim API key ke perangkat.");

      setStep("success");
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : "Gagal mendaftarkan perangkat.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Send API key to ESP32 ───────────────────────────── */
  const sendApiKeyToDevice = async (apiKey: string): Promise<boolean> => {
    const apiBaseUrl = (
      (process.env.EXPO_PUBLIC_API_BASE_URL ||
        "https://mogi-backend-firebase.vercel.app") as string
    )
      .trim()
      .replace(/\/$/, "");

    const payload = JSON.stringify({
      deviceCode: deviceCode.trim(),
      deviceApiKey: apiKey,
      apiBaseUrl,
    });

    // NOTE: ESP32 membaca sampai '\n'
    const ok = await sendData(payload + "\n");
    return ok;
  };

  /* ── Manual re-send API key ──────────────────────────── */
  const [isResending, setIsResending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);

  const handleResendKey = async () => {
    if (!createdApiKey || !connectedDevice) return;
    setIsResending(true);
    setResendMsg(null);
    try {
      const ok = await sendApiKeyToDevice(createdApiKey);
      setProvisionOk(ok);
      setProvisionError(ok ? null : "Gagal mengirim API key ke perangkat.");
      setResendMsg(
        ok
          ? "API key berhasil dikirim ulang ke perangkat."
          : "Gagal mengirim. Coba lagi.",
      );
    } catch {
      setResendMsg("Gagal mengirim. Coba lagi.");
    } finally {
      setIsResending(false);
    }
  };

  /* ── step indicator ──────────────────────────────────── */
  const renderStepIndicator = () => {
    const steps = [
      { key: "wifi", label: "WiFi" },
      { key: "pin", label: "PIN" },
      { key: "done", label: "Selesai" },
    ];
    const currentIdx =
      step === "checking" || step === "error" ? 0 : step === "register" ? 1 : 2;

    return (
      <View className="mb-6 flex-row items-center justify-center">
        {steps.map((s, idx) => (
          <React.Fragment key={s.key}>
            <View
              className={`h-8 w-8 items-center justify-center rounded-full ${
                idx <= currentIdx ? "bg-[#00BF63]" : "bg-[#E5E7EB]"
              }`}
            >
              {idx < currentIdx ? (
                <Ionicons name="checkmark" size={16} color="#fff" />
              ) : (
                <Text
                  className={`text-xs font-semibold ${
                    idx <= currentIdx ? "text-white" : "text-[#9CA3AF]"
                  }`}
                >
                  {idx + 1}
                </Text>
              )}
            </View>
            {idx < steps.length - 1 && (
              <View
                className={`mx-2 h-[2px] w-10 rounded-full ${
                  idx < currentIdx ? "bg-[#00BF63]" : "bg-[#E5E7EB]"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </View>
    );
  };

  /* ── Checking view (auto on mount) ───────────────────── */
  const renderCheckingStep = () => (
    <View className="items-center py-16">
      <ActivityIndicator size="large" color="#00BF63" />
      <Text className="mt-4 text-sm text-[#6B7280]">
        Memeriksa perangkat {deviceCode}...
      </Text>
    </View>
  );

  /* ── Error view ──────────────────────────────────────── */
  const renderErrorStep = () => (
    <View className="items-center">
      <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-red-100">
        <Ionicons name="close-circle" size={40} color="#DC2626" />
      </View>
      <Text className="text-lg font-semibold text-black">
        Tidak Bisa Mendaftar
      </Text>
      <Text className="mt-2 text-center text-xs text-[#6B7280] px-4">
        {error}
      </Text>
      <View className="mt-6 w-full gap-3">
        <GradientButton title="Coba Lagi" onPress={checkDeviceStatus} />
        <BorderedButton title="Kembali" onPress={() => router.back()} />
      </View>
    </View>
  );

  /* ── Register (PIN) view ─────────────────────────────── */
  const renderRegisterStep = () => (
    <View>
      <View className="mb-6 items-center">
        <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-[#E6FAF1]">
          <Ionicons name="lock-closed-outline" size={36} color="#00BF63" />
        </View>
        <Text className="text-lg font-semibold text-black">
          Buat PIN Perangkat
        </Text>
        <Text className="mt-1 text-center text-xs text-[#6B7280]">
          Buat PIN 4-6 digit untuk mengamankan perangkat{" "}
          <Text className="font-semibold">{deviceCode}</Text>
        </Text>
      </View>

      {/* Device info card */}
      <View className="mb-5 rounded-2xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3 flex-row items-center">
        <Ionicons name="checkmark-circle" size={20} color="#00BF63" />
        <View className="ml-3 flex-1">
          <Text className="text-xs font-medium text-[#065F46]">
            Perangkat tersedia
          </Text>
          <Text className="text-[10px] text-[#047857]">
            {(statusInfo as any)?.deviceName ?? deviceCode} — belum terdaftar
          </Text>
        </View>
      </View>

      {/* Error inline */}
      {error && (
        <View className="mb-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex-row items-start">
          <Ionicons
            name="alert-circle"
            size={18}
            color="#DC2626"
            style={{ marginTop: 1 }}
          />
          <Text className="ml-2 flex-1 text-xs text-[#991B1B]">{error}</Text>
          <Pressable onPress={() => setError(null)} hitSlop={8}>
            <Ionicons name="close" size={16} color="#DC2626" />
          </Pressable>
        </View>
      )}

      {/* PIN */}
      <Text className="mb-2 text-xs font-medium text-[#6B7280]">PIN Baru</Text>
      <View className="mb-4 rounded-2xl border border-[#D1D5DB] bg-[#F9FAFB] px-4 py-3 flex-row items-center">
        <Ionicons name="keypad-outline" size={18} color="#9CA3AF" />
        <TextInput
          placeholder="4-6 digit angka"
          keyboardType="number-pad"
          maxLength={6}
          secureTextEntry={!showPin}
          value={pin}
          onChangeText={(t) => {
            setPin(t);
            setError(null);
          }}
          className="ml-3 flex-1 text-sm text-black"
          placeholderTextColor="#9CA3AF"
        />
        <Pressable onPress={() => setShowPin(!showPin)} hitSlop={8}>
          <Ionicons
            name={showPin ? "eye-off" : "eye"}
            size={20}
            color="#9CA3AF"
          />
        </Pressable>
      </View>

      {/* Confirm PIN */}
      <Text className="mb-2 text-xs font-medium text-[#6B7280]">
        Konfirmasi PIN
      </Text>
      <View className="mb-6 rounded-2xl border border-[#D1D5DB] bg-[#F9FAFB] px-4 py-3 flex-row items-center">
        <Ionicons name="keypad-outline" size={18} color="#9CA3AF" />
        <TextInput
          placeholder="Ulangi PIN"
          keyboardType="number-pad"
          maxLength={6}
          secureTextEntry={!showPin}
          value={confirmPin}
          onChangeText={(t) => {
            setConfirmPin(t);
            setError(null);
          }}
          className="ml-3 flex-1 text-sm text-black"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <GradientButton
        title={isLoading ? "Mendaftarkan..." : "Daftarkan Perangkat"}
        onPress={handleRegister}
        disabled={isLoading || !pin.trim() || !confirmPin.trim()}
      />
      <View className="mt-3">
        <BorderedButton title="Kembali" onPress={() => router.back()} />
      </View>
    </View>
  );

  /* ── Provisioning view ───────────────────────────────── */
  const renderProvisioningStep = () => (
    <View className="items-center py-16">
      <ActivityIndicator size="large" color="#00BF63" />
      <Text className="mt-4 text-sm text-[#6B7280]">
        Mengirim API key ke perangkat...
      </Text>
    </View>
  );

  /* ── Success view ────────────────────────────────────── */
  const renderSuccessStep = () => (
    <View className="items-center">
      <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-[#D1FAE5]">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-[#00BF63]">
          <Ionicons name="checkmark" size={36} color="#fff" />
        </View>
      </View>

      <Text className="text-xl font-semibold text-black">Berhasil!</Text>
      <Text className="mt-2 text-center text-sm text-[#6B7280] px-4">
        Perangkat {deviceCode} berhasil didaftarkan.
      </Text>

      {provisionOk === true ? (
        <View className="mt-3 rounded-2xl bg-green-50 border border-[#D1FAE5] px-4 py-3 w-full">
          <Text className="text-xs font-medium text-green-800">
            API key berhasil dikirim ke perangkat.
          </Text>
        </View>
      ) : provisionOk === false ? (
        <View className="mt-3 rounded-2xl bg-red-50 border border-[#FECACA] px-4 py-3 w-full">
          <Text className="text-xs font-medium text-red-700">
            {provisionError ??
              "API key belum terkirim ke perangkat. Gunakan Kirim Ulang."}
          </Text>
        </View>
      ) : null}

      {/* API Key display */}
      {createdApiKey && (
        <View className="mt-6 w-full rounded-2xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-4">
          <Text className="text-xs font-semibold text-[#065F46]">
            Device API Key
          </Text>
          <View className="mt-2 rounded-2xl bg-white border border-[#E5E7EB] px-3 py-3">
            <Text className="text-[11px] text-black" selectable>
              {createdApiKey}
            </Text>
          </View>

          {/* Re-send button */}
          {connectedDevice && (
            <View className="mt-3">
              {resendMsg && (
                <Text
                  className={`mb-2 text-[10px] ${resendMsg.includes("berhasil") ? "text-[#16A34A]" : "text-[#DC2626]"}`}
                >
                  {resendMsg}
                </Text>
              )}
              <BorderedButton
                title={isResending ? "Mengirim..." : "Kirim Ulang ke Perangkat"}
                onPress={handleResendKey}
                disabled={isResending}
              />
            </View>
          )}
        </View>
      )}

      <View className="mt-8 w-full gap-3">
        <GradientButton
          title="Ke Beranda"
          onPress={() => router.replace("/(tabs)/homescreen" as never)}
        />
      </View>
    </View>
  );

  /* ── main render ─────────────────────────────────────── */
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
            <Text className="flex-1 text-center text-sm font-medium text-black">
              Daftarkan Perangkat
            </Text>
            <View className="w-8" />
          </View>

          {renderStepIndicator()}

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {step === "checking" && renderCheckingStep()}
            {step === "error" && renderErrorStep()}
            {step === "register" && renderRegisterStep()}
            {step === "provisioning" && renderProvisioningStep()}
            {step === "success" && renderSuccessStep()}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
