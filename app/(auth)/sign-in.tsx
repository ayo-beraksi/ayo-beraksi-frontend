import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

const SignInPage = () => {
  const router = useRouter();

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
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>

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
              onPress={() => router.push("/(tabs)/homescreen" as never)}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignInPage;
