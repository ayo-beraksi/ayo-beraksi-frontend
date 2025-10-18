import BorderedButton from "@/components/bordered-button";
import GradientButton from "@/components/button";
import InlineSvg from "@/components/inline-svg";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AuthScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-white mt-[65px]">
      <View className="items-center justify-center">
        <InlineSvg size={144} />

        <View className="text-center w-full ">
          <Text className="text-primary-green text-[28px] font-semibold mt-[71px] text-center">
            Mogi
          </Text>
          <Text className="text-center w-[358px] mx-auto mt-2 mb-[46px] text-sm font-medium text-secondary">
            Silakan pilih untuk daftar akun baru atau masuk dengan akun yang
            sudah ada.
          </Text>
          <View className="gap-5">
            <GradientButton title="Daftar dengan email" />
            <BorderedButton title="Masuk dengan google" />
            <Text className="mx-auto text-secondary">
              Sudah punya akun?{" "}
              <Text className="text-primary-green">Masuk</Text>
            </Text>
          </View>
          <Text className="max-w-[359px] text-center mx-auto text-secondary font-medium text-sm mt-[54px]">
            Dengan melanjutkan, Anda setuju dengan{" "}
            <Text className="text-primary-green">Syarat & Ketentuan</Text> dan{" "}
            <Text className="text-primary-green">Kebijakan Privasi</Text> Mogi.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AuthScreen;
