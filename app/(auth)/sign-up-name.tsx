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

const SignUpNamePage = () => {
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
              Daftar | Input nama
            </Text>
            <View className="w-6" />
          </View>

          {/* Content */}
          <View className="flex-1">
            <Text className="text-center text-lg font-semibold text-primary-green">
              Nama Lengkap Anda
            </Text>
            <Text className="mt-1 mb-8 text-center text-xs text-secondary">
              Kami akan menggunakan nama ini untuk menyapa Anda di dalam
              aplikasi.
            </Text>

            <Text className="mb-2 text-xs font-medium text-secondary">
              Nama
            </Text>
            <View className="rounded-2xl border border-gray-300 px-4 py-3">
              <TextInput
                placeholder="Contoh: John Doe"
                className="text-sm text-black"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Footer */}
          <View>
            <GradientButton
              title="Lanjut"
              onPress={() => router.push("/(auth)/sign-up-password" as never)}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpNamePage;
