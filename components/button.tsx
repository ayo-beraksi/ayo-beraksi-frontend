import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, TouchableOpacity, TouchableOpacityProps } from "react-native";

interface GradientButtonProps extends TouchableOpacityProps {
  title?: string;
  onPress?: () => void;
  colors?: string[]; // optional, default warna hijau
  disabled?: boolean;
}

const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  disabled = false,
  className,
  ...rest
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      className={`w-[400px] mx-auto rounded-2xl overflow-hidden ${
        disabled ? "opacity-60" : ""
      } ${className || ""}`}
      {...rest}
    >
      <LinearGradient
        colors={["#00BF63", "#048949"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="py-[18px] rounded-2xl w-full"
      >
        <Text className="font-medium text-white text-center">{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default GradientButton;
