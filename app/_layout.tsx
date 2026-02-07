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
import { BluetoothProvider } from "@/state/bluetooth";

export const unstable_settings = {
  anchor: "(tabs)",
};

function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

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
  }, [segments, session, isLoading, router]);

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
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen
                name="(bluetooth)"
                options={{ headerShown: false }}
              />
            </Stack>
          </AuthGate>
          <StatusBar style="auto" />
        </ThemeProvider>
      </BluetoothProvider>
    </AuthProvider>
  );
}
