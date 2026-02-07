import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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

const SignUpPage = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");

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
              Daftar | Input email
            </Text>
            <View className="w-6" />
          </View>

          {/* Content */}
          <View className="flex-1">
            <Text className="text-2xl font-semibold text-primary-green text-center">
              Buat Akun Anda
            </Text>
            <Text className="mt-1 mb-6 text-lg text-secondary text-center">
              Masukkan email Anda untuk melanjutkan pendaftaran.
            </Text>

            <Text className="mb-2 text-base font-medium text-secondary">
              Alamat Email
            </Text>
            <View className="rounded-2xl border border-gray-300 px-4 py-3">
              <TextInput
                placeholder="contoh@gmail.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Footer button */}
          <View>
            <GradientButton
              title="Lanjut"
              onPress={() =>
                router.push({
                  pathname: "/(auth)/sign-up-name",
                  params: { email: email.trim() },
                })
              }
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpPage;
