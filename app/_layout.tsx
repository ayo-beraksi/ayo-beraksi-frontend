import "./global.css";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";

import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { AuthProvider, useAuth } from "@/state/auth";
import { BluetoothProvider, useBluetooth } from "@/state/bluetooth";

export const unstable_settings = {
  anchor: "(tabs)",
};

function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, isLoading } = useAuth();
  const { resetBluetooth } = useBluetooth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // If user is logged out, ensure Bluetooth state is fully reset
    // to avoid stale "connected" UI and "device is not connected" errors.
    if (!session) {
      void resetBluetooth();
    }

    const inAuthGroup = segments[0] === "(auth)";
    const inBluetoothGroup = segments[0] === "(bluetooth)";
    const inOnboarding = segments[0] === "(tabs)" && segments.length === 1;

    if (!session && (inAuthGroup || inBluetoothGroup || inOnboarding)) {
      return;
    }

    if (!session && !inAuthGroup) {
      router.replace("/(auth)" as never);
      return;
    }

    if (session && inAuthGroup) {
      router.replace("/(tabs)/homescreen" as never);
    }
  }, [segments, session, isLoading, router, resetBluetooth]);

  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <BluetoothProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <AuthGate>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(bluetooth)" />
              <Stack.Screen name="modal" options={{ presentation: "modal" }} />
            </Stack>
          </AuthGate>
          <StatusBar style="auto" />
        </ThemeProvider>
      </BluetoothProvider>
    </AuthProvider>
  );
}
