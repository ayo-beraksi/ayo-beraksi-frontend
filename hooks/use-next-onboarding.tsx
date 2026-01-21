import { onBoardingContent } from "@/contents/on-boarding-content";
import { useNavigation } from "expo-router";
import { useState } from "react";

const useNextOnboarding = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const router = useNavigation();

  const handleNext = () => {
    setActiveIndex((prevState) => prevState + 1);
  };

  const handleActiveIndex = (id: number) => {
    setActiveIndex(id);
  };

  const handleSkip = () => {
    router.navigate("(auth)" as never);
  };

  const handleAuthNavigate = () => {
    router.navigate("(auth)" as never);
  };

  const isLastIndex = activeIndex === onBoardingContent.length - 1;

  const content = onBoardingContent[activeIndex];
  return {
    handleNext,
    activeIndex,
    content,
    handleActiveIndex,
    handleAuthNavigate,
    isLastIndex,
    handleSkip,
  };
};

export default useNextOnboarding;
