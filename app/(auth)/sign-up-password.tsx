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

const SignUpPasswordPage = () => {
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
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Footer */}
          <View>
            <GradientButton
              title="Daftar"
              onPress={() => router.push("/(auth)/sign-in" as never)}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpPasswordPage;
