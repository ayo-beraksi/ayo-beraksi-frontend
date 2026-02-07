import { useCallback, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";

export type WifiNetwork = {
  SSID: string;
  BSSID: string;
  capabilities: string;
  frequency: number;
  level: number;
  timestamp: number;
};

type UseWifiScanReturn = {
  isScanning: boolean;
  networks: WifiNetwork[];
  error: string | null;
  scanWifi: () => Promise<void>;
  clearError: () => void;
};

const useWifiScan = (): UseWifiScanReturn => {
  const [isScanning, setIsScanning] = useState(false);
  const [networks, setNetworks] = useState<WifiNetwork[]>([]);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== "android") {
      setError("WiFi scanning hanya tersedia di Android.");
      return false;
    }

    try {
      const permissions = [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];

      // Android 13+ (API 33+) requires additional permissions
      if (Platform.Version >= 33) {
        permissions.push(
          PermissionsAndroid.PERMISSIONS.NEARBY_WIFI_DEVICES as any,
        );
      }

      const result = await PermissionsAndroid.requestMultiple(permissions);

      const granted = Object.values(result).every(
        (status) => status === PermissionsAndroid.RESULTS.GRANTED,
      );

      if (!granted) {
        setError("Permission lokasi ditolak. Izinkan untuk scan WiFi.");
        return false;
      }

      return true;
    } catch (err) {
      setError("Gagal meminta permission lokasi.");
      return false;
    }
  }, []);

  const scanWifi = useCallback(async () => {
    if (Platform.OS === "web") {
      setError("WiFi scanning tidak tersedia di web.");
      return;
    }

    setIsScanning(true);
    setError(null);

    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        setIsScanning(false);
        return;
      }

      // Dynamic import for react-native-wifi-reborn
      const WifiManager = require("react-native-wifi-reborn").default;

      // Check if WiFi is enabled
      const isEnabled = await WifiManager.isEnabled();
      if (!isEnabled) {
        setError("WiFi sedang OFF. Nyalakan WiFi untuk scan.");
        setIsScanning(false);
        return;
      }

      // Scan for networks
      const wifiList = await WifiManager.loadWifiList();
      console.log("WiFi networks found:", wifiList.length);

      // Filter duplicates and sort by signal strength
      const uniqueNetworks = wifiList
        .filter(
          (network: WifiNetwork) => network.SSID && network.SSID.trim() !== "",
        )
        .reduce((acc: WifiNetwork[], network: WifiNetwork) => {
          const existing = acc.find((n) => n.SSID === network.SSID);
          if (!existing || network.level > existing.level) {
            return [...acc.filter((n) => n.SSID !== network.SSID), network];
          }
          return acc;
        }, [])
        .sort((a: WifiNetwork, b: WifiNetwork) => b.level - a.level);

      setNetworks(uniqueNetworks);
    } catch (err: any) {
      console.error("WiFi scan error:", err);
      setError(
        err?.message ?? "Gagal scan WiFi. Pastikan WiFi dan lokasi aktif.",
      );
    } finally {
      setIsScanning(false);
    }
  }, [requestPermissions]);

  return {
    isScanning,
    networks,
    error,
    scanWifi,
    clearError,
  };
};

export default useWifiScan;
