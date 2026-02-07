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
import { useAuth } from "@/state/auth";

const SignInPage = () => {
  const router = useRouter();
  const { signIn } = useAuth();
  const params = useLocalSearchParams<{ email?: string }>();

  const initialEmail = useMemo(() => {
    return typeof params.email === "string" ? params.email : "";
  }, [params.email]);

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace("/(tabs)/homescreen" as never);
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError("Gagal masuk. Coba lagi.");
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
              Masuk
            </Text>
            <View className="w-6" />
          </View>

          {/* Content */}
          <View className="flex-1">
            <Text className="text-center text-lg font-semibold text-primary-green">
              Masuk ke Akun Anda
            </Text>
            <Text className="mt-1 mb-8 text-center text-xs text-secondary">
              Masukkan email dan password terdaftar Anda.
            </Text>

            <Text className="mb-2 text-xs font-medium text-secondary">
              Alamat Email
            </Text>
            <View className="mb-4 rounded-2xl border border-gray-300 px-4 py-3">
              <TextInput
                placeholder="contoh@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <Text className="mb-2 text-xs font-medium text-secondary">
              Password
            </Text>
            <View className="rounded-2xl border border-gray-300 px-4 py-3">
              <TextInput
                placeholder="Masukkan password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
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

            <View className="mt-3 flex-row justify-end">
              <Text className="text-xs text-secondary">
                Belum punya akun?{" "}
                <Text
                  className="text-primary-green"
                  onPress={() => router.push("/(auth)/sign-up" as never)}
                >
                  Daftar
                </Text>
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View>
            <GradientButton
              title="Masuk"
              onPress={handleSubmit}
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

export default SignInPage;
