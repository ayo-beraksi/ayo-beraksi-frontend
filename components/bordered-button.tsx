import React from "react";
import { Text, TouchableOpacity, TouchableOpacityProps } from "react-native";

interface BorderedButtonProps extends TouchableOpacityProps {
  title?: string;
  onPress?: () => void;
  disabled?: boolean;
}

const BorderedButton: React.FC<BorderedButtonProps> = ({
  title,
  onPress,
  disabled,
  className,
  ...rest
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      className={`w-[340px] border border-primary-green mx-auto rounded-2xl ${className || ""}`}
      {...rest}
    >
      <Text className="text-green-dark text-center py-[18px]">{title}</Text>
    </TouchableOpacity>
  );
};

export default BorderedButton;
