import GradientButton from "@/components/button";
import InlineSvg from "@/components/inline-svg";
import useNextOnboarding from "@/hooks/use-next-onboarding";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const FOOTER_VERTICAL_GAP_PX = 16;
const BUTTON_VERTICAL_PADDING_PX = 18;

export default function Onboarding() {
  const {
    handleNext,
    content,
    activeIndex,
    handleActiveIndex,
    handleAuthNavigate,
    isLastIndex,
    handleSkip,
  } = useNextOnboarding();

  const { bottom: bottomSafeInset } = useSafeAreaInsets();

  const estimatedFooterHeightPx = BUTTON_VERTICAL_PADDING_PX * 2 + 20;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        <View className="absolute right-5 top-0 z-10">
          <Text
            className={`text-primary-green font-medium ${isLastIndex ? "hidden" : ""}`}
            onPress={handleSkip}
          >
            Skip
          </Text>
        </View>

        <ScrollView
          className="flex-1 px-5"
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 40,
            paddingBottom:
              estimatedFooterHeightPx +
              FOOTER_VERTICAL_GAP_PX +
              bottomSafeInset,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center">
            <InlineSvg size={144} className="mb-[45px]" />

            <Text className="text-[28px]">{content.title}</Text>

            <Text className="text-[#8D8D8D] font-medium mt-2 text-center">
              {content.description}
            </Text>
          </View>
        </ScrollView>

        <View className="mb-[26px]">
          <View className="gap-[6px] flex-row items-center justify-center mb-[47px]">
            {Array.from({ length: 3 }).map((_, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => handleActiveIndex(idx)}
              >
                <View
                  className={`rounded-[10px] h-2 ${idx === activeIndex ? "w-[19px] bg-[#00BF63]" : "w-2 bg-[#E1E1E1]"}`}
                />
              </TouchableOpacity>
            ))}
          </View>

          <GradientButton
            title={isLastIndex ? "Mulai Sekarang" : "Lanjut"}
            onPress={isLastIndex ? handleAuthNavigate : handleNext}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
