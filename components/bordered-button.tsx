import { Text, TouchableOpacity } from "react-native";

interface BorderedButtonProps {
  title?: string;
  onPress?: () => void;
  disabled?: boolean;
}

const BorderedButton = ({ title, onPress, disabled }: BorderedButtonProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      className="w-[340px] border border-primary-green mx-auto rounded-2xl"
    >
      <Text className="text-green-dark text-center py-[18px]">{title}</Text>
    </TouchableOpacity>
  );
};

export default BorderedButton;
