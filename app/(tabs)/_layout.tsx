import { Stack } from "expo-router";

export default function TabsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="homescreen" />
      <Stack.Screen name="analytics" />
      <Stack.Screen name="device-detail" />
      <Stack.Screen name="explore" />
      <Stack.Screen name="history" />
      <Stack.Screen name="history-detail" />
      <Stack.Screen name="prediction" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="settings-detail" />
      <Stack.Screen name="settings-preset" />
    </Stack>
  );
}
