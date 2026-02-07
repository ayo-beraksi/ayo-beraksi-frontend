import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import GradientButton from "@/components/button";
import { ApiError } from "@/services/api";
import * as authService from "@/services/auth";

const SignUpPasswordPage = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; name?: string }>();

  const email = useMemo(() => {
    return typeof params.email === "string" ? params.email : "";
  }, [params.email]);

  const name = useMemo(() => {
    return typeof params.name === "string" ? params.name : "";
  }, [params.name]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    setError(null);
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedName) {
      setError("Data pendaftaran tidak lengkap. Ulangi dari awal.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.register(trimmedEmail, password, trimmedName);
      router.replace({ pathname: "/(auth)/sign-in", params: { email: trimmedEmail } });
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError("Gagal daftar. Coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 24 : 0}
      >
        <View className="flex-1 px-6 pt-4 pb-6">
          {/* Header */}
          <View className="mb-8 flex-row items-center">
            <Pressable
              onPress={() => router.back()}
              className="-ml-2 rounded-full p-2"
              hitSlop={8}
            >
              <Ionicons name="chevron-back" size={24} color="#111827" />
            </Pressable>
            <Text className="flex-1 text-center text-xs font-medium text-secondary">
              Daftar | Password
            </Text>
            <View className="w-6" />
          </View>

          {/* Content */}
          <View className="flex-1">
            <Text className="text-center text-lg font-semibold text-primary-green">
              Atur Password
            </Text>
            <Text className="mt-1 mb-8 text-center text-xs text-secondary">
              Silakan buat password yang aman namun mudah Anda ingat.
            </Text>

            <Text className="mb-2 text-xs font-medium text-secondary">
              Password
            </Text>
            <View className="mb-4 rounded-2xl border border-gray-300 px-4 py-3">
              <TextInput
                placeholder="Masukkan password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <Text className="mb-2 text-xs font-medium text-secondary">
              Konfirmasi Password
            </Text>
            <View className="rounded-2xl border border-gray-300 px-4 py-3">
              <TextInput
                placeholder="Ulang password"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {error ? (
              <View className="mt-3 rounded-2xl bg-red-50 px-4 py-3">
                <Text className="text-xs font-medium text-red-700">
                  {error}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Footer */}
          <View>
            <GradientButton
              title="Daftar"
              onPress={handleRegister}
            />
            <Text className="mt-2 text-center text-[10px] text-[#9CA3AF]">
              {isSubmitting ? "Memproses..." : ""}
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpPasswordPage;
