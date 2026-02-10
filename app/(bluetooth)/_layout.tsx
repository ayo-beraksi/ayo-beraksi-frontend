import { Stack } from "expo-router";

export default function BluetoothLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="wifi-setup" />
      <Stack.Screen name="device-register" />
      <Stack.Screen name="forget-reset" />
    </Stack>
  );
}
