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

const SignUpCodePage = () => {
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
              Daftar | Input kode
            </Text>
            <View className="w-6" />
          </View>

          {/* Content */}
          <View className="flex-1">
            <Text className="text-center text-lg font-semibold text-primary-green">
              Silahkan cek email Anda
            </Text>
            <Text className="mt-1 mb-8 text-center text-xs text-secondary">
              Kami telah mengirimkan 4 angka kode verifikasi ke alamat email
              Anda.
            </Text>

            <View className="mb-4 flex-row items-center justify-between gap-3 px-4">
              {[0, 1, 2, 3].map((index) => (
                <View
                  key={index}
                  className="h-12 flex-1 items-center justify-center rounded-2xl border border-gray-300"
                >
                  <TextInput
                    keyboardType="number-pad"
                    maxLength={1}
                    className="text-center text-base text-black"
                  />
                </View>
              ))}
            </View>

            <Text className="text-center text-xs text-secondary">
              Kode tidak terkirim?{' '}
              <Text className="text-primary-green">Kirim Ulang</Text>
            </Text>
          </View>

          {/* Footer */}
          <View>
            <GradientButton
              title="Verifikasi"
              onPress={() => router.push("/(auth)/sign-up-name" as never)}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpCodePage;
