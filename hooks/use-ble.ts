import { useCallback, useEffect, useRef, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";

// Types for Bluetooth Classic
type BluetoothDevice = {
  id: string;
  name: string | null;
  address: string;
  bonded?: boolean;
  extra?: Record<string, unknown>;
};

type UseBluetoothReturn = {
  isScanning: boolean;
  isConnected: boolean;
  devices: BluetoothDevice[];
  pairedDevices: BluetoothDevice[];
  connectedDevice: BluetoothDevice | null;
  error: string | null;
  isBluetoothEnabled: boolean;
  startScan: () => Promise<void>;
  stopScan: () => Promise<void>;
  getPairedDevices: () => Promise<void>;
  connectToDevice: (address: string) => Promise<BluetoothDevice | void>;
  disconnectFromDevice: () => Promise<void>;
  resetBluetooth: () => Promise<void>;
  sendData: (data: string) => Promise<boolean>;
  enableBluetooth: () => Promise<void>;
};

const SCAN_TIMEOUT_MS = 30 * 1000; // 30 seconds for Classic BT discovery

const useBluetooth = (): UseBluetoothReturn => {
  const RNBluetoothClassicRef = useRef<any>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const discoverySubRef = useRef<{ remove: () => void } | null>(null);

  const [isBluetoothAvailable, setIsBluetoothAvailable] = useState(true);
  const [isBluetoothEnabled, setIsBluetoothEnabled] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [pairedDevices, setPairedDevices] = useState<BluetoothDevice[]>([]);
  const [connectedDevice, setConnectedDevice] =
    useState<BluetoothDevice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isConnected = Boolean(connectedDevice);

  // ======================
  // INIT BLUETOOTH CLASSIC
  // ======================

  useEffect(() => {
    if (Platform.OS === "web") {
      setIsBluetoothAvailable(false);
      setError("Bluetooth Classic tidak tersedia di web.");
      return;
    }

    const initBluetooth = async () => {
      try {
        const RNBluetoothClassic =
          require("react-native-bluetooth-classic").default;
        RNBluetoothClassicRef.current = RNBluetoothClassic;

        // Check if Bluetooth is available on device
        const available = await RNBluetoothClassic.isBluetoothAvailable();
        setIsBluetoothAvailable(available);

        if (!available) {
          setError("Bluetooth tidak tersedia di perangkat ini.");
          return;
        }

        // Check if Bluetooth is enabled
        const enabled = await RNBluetoothClassic.isBluetoothEnabled();
        setIsBluetoothEnabled(enabled);

        if (!enabled) {
          setError(
            "Bluetooth sedang OFF. Nyalakan Bluetooth untuk melanjutkan.",
          );
        }
      } catch (err) {
        console.warn("Bluetooth Classic module not available", err);
        setIsBluetoothAvailable(false);
        setError(
          "Bluetooth Classic module tidak tersedia. Pastikan pakai Dev Build (expo run:android / EAS build), bukan Expo Go.",
        );
      }
    };

    initBluetooth();

    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }

      if (discoverySubRef.current) {
        discoverySubRef.current.remove();
        discoverySubRef.current = null;
      }
    };
  }, []);

  // ======================
  // PERMISSION HANDLER
  // ======================

  const requestPermissions = useCallback(
    async (purpose: "scan" | "connect" = "scan"): Promise<boolean> => {
      if (Platform.OS !== "android") return true;

      try {
        // Android 12+ (API 31+) requires runtime permissions for Bluetooth operations.
        // Android 11 and below typically requires Location for discovery.
        const permissions = (() => {
          if (Platform.Version >= 31) {
            if (purpose === "connect") {
              return [PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT];
            }

            return [
              PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
              PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            ];
          }

          if (purpose === "scan") {
            return [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
          }

          return [];
        })();

        if (permissions.length === 0) return true;

        const result = await PermissionsAndroid.requestMultiple(permissions);

        const granted = Object.values(result).every(
          (status) => status === PermissionsAndroid.RESULTS.GRANTED,
        );

        if (!granted) {
          setError(
            purpose === "scan"
              ? "Permission Bluetooth ditolak. Izinkan permission agar bisa scan perangkat."
              : "Permission Bluetooth ditolak. Izinkan permission agar bisa connect perangkat.",
          );
        }

        return granted;
      } catch {
        setError("Gagal meminta permission Bluetooth.");
        return false;
      }
    },
    [],
  );

  // ======================
  // ENABLE BLUETOOTH
  // ======================

  const enableBluetooth = useCallback(async () => {
    const RNBluetoothClassic = RNBluetoothClassicRef.current;
    if (!RNBluetoothClassic) return;

    try {
      const hasPermission = await requestPermissions("connect");
      if (!hasPermission) return;

      const enabled = await RNBluetoothClassic.requestBluetoothEnabled();
      setIsBluetoothEnabled(enabled);

      if (!enabled) {
        setError("User menolak menyalakan Bluetooth.");
      } else {
        setError(null);
      }
    } catch (err: any) {
      setError(err?.message ?? "Gagal mengaktifkan Bluetooth.");
    }
  }, [requestPermissions]);

  // ======================
  // GET PAIRED DEVICES
  // ======================

  const getPairedDevices = useCallback(async () => {
    const RNBluetoothClassic = RNBluetoothClassicRef.current;
    if (!RNBluetoothClassic) return;

    try {
      const hasPermission = await requestPermissions("connect");
      if (!hasPermission) return;

      const paired = await RNBluetoothClassic.getBondedDevices();
      console.log("PAIRED DEVICES:", paired);

      const mappedDevices: BluetoothDevice[] = paired.map((d: any) => ({
        id: d.address,
        name: d.name,
        address: d.address,
        bonded: true,
        extra: d.extra,
      }));

      setPairedDevices(mappedDevices);
    } catch (err: any) {
      console.error("Error getting paired devices:", err);
      setError(
        err?.message ??
          "Gagal mengambil daftar perangkat yang sudah dipasangkan.",
      );
    }
  }, [requestPermissions]);

  // ======================
  // CLEANUP SCAN
  // ======================

  const cleanupScan = useCallback(async () => {
    const RNBluetoothClassic = RNBluetoothClassicRef.current;

    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }

    if (discoverySubRef.current) {
      discoverySubRef.current.remove();
      discoverySubRef.current = null;
    }

    try {
      if (RNBluetoothClassic) {
        await RNBluetoothClassic.cancelDiscovery();
      }
    } catch {
      // Ignore cancel errors
    }

    setIsScanning(false);
  }, []);

  // ======================
  // START SCAN (DISCOVERY)
  // ======================

  const startScan = useCallback(async () => {
    console.log("SCAN BUTTON PRESSED");

    if (!isBluetoothAvailable || Platform.OS === "web") {
      console.log("BLUETOOTH NOT AVAILABLE");
      setError("Bluetooth tidak tersedia.");
      return;
    }

    const RNBluetoothClassic = RNBluetoothClassicRef.current;

    if (!RNBluetoothClassic) {
      console.log("BLUETOOTH CLASSIC MODULE NULL");
      setError("Module Bluetooth Classic tidak tersedia.");
      return;
    }

    // Cleanup previous scan
    await cleanupScan();

    // Request permissions
    const hasPermission = await requestPermissions();
    console.log("PERMISSION RESULT:", hasPermission);

    if (!hasPermission) {
      return;
    }

    // Check if Bluetooth is enabled
    const enabled = await RNBluetoothClassic.isBluetoothEnabled();
    setIsBluetoothEnabled(enabled);

    if (!enabled) {
      setError("Bluetooth sedang OFF. Nyalakan Bluetooth dulu.");
      return;
    }

    try {
      console.log("START BLUETOOTH DISCOVERY");

      setDevices([]);
      setError(null);
      setIsScanning(true);

      // Subscribe to device discovery events
      const subscription = RNBluetoothClassic.onDeviceDiscovered(
        (device: any) => {
          console.log("FOUND DEVICE:", device.name, device.address);

          const newDevice: BluetoothDevice = {
            id: device.address,
            name: device.name,
            address: device.address,
            bonded: device.bonded ?? false,
            extra: device.extra,
          };

          setDevices((prev) => {
            const exists = prev.some((d) => d.address === newDevice.address);
            return exists ? prev : [...prev, newDevice];
          });
        },
      );

      discoverySubRef.current = subscription;

      // Start discovery
      const discoveredDevices = await RNBluetoothClassic.startDiscovery();
      console.log(
        "DISCOVERY COMPLETE:",
        discoveredDevices?.length ?? 0,
        "devices",
      );

      // Map discovered devices
      if (discoveredDevices && discoveredDevices.length > 0) {
        const mappedDevices: BluetoothDevice[] = discoveredDevices.map(
          (d: any) => ({
            id: d.address,
            name: d.name,
            address: d.address,
            bonded: d.bonded ?? false,
            extra: d.extra,
          }),
        );

        setDevices(mappedDevices);
      }

      setIsScanning(false);

      if (discoverySubRef.current) {
        discoverySubRef.current.remove();
        discoverySubRef.current = null;
      }
    } catch (err: any) {
      console.error("SCAN ERROR:", err);
      setError(err?.message ?? "Gagal melakukan scan Bluetooth.");
      setIsScanning(false);
    }

    // Timeout fallback
    scanTimeoutRef.current = setTimeout(async () => {
      console.log("SCAN TIMEOUT");
      await cleanupScan();
    }, SCAN_TIMEOUT_MS);
  }, [cleanupScan, isBluetoothAvailable, requestPermissions]);

  // ======================
  // STOP SCAN
  // ======================

  const stopScan = useCallback(async () => {
    await cleanupScan();
  }, [cleanupScan, requestPermissions]);

  // ======================
  // CONNECT TO DEVICE
  // ======================

  const connectToDevice = useCallback(
    async (address: string) => {
      const RNBluetoothClassic = RNBluetoothClassicRef.current;
      if (!RNBluetoothClassic) {
        setError("Module Bluetooth Classic tidak tersedia.");
        return;
      }

      try {
        console.log("CONNECTING TO:", address);

        const hasPermission = await requestPermissions("connect");
        if (!hasPermission) return;

        // Stop any ongoing scan
        await cleanupScan();

        // Check if already connected
        const isAlreadyConnected =
          await RNBluetoothClassic.isDeviceConnected(address);
        if (isAlreadyConnected) {
          console.log("ALREADY CONNECTED");
          const device = await RNBluetoothClassic.getConnectedDevice(address);
          const mappedDevice: BluetoothDevice = {
            id: device.address,
            name: device.name,
            address: device.address,
            bonded: device.bonded ?? false,
          };
          setConnectedDevice(mappedDevice);
          return mappedDevice;
        }

        // Connect to device
        const device = await RNBluetoothClassic.connectToDevice(address, {
          connectionType: "binary",
          delimiter: "\n",
          charset: "utf-8",
        });

        console.log("CONNECTED TO:", device.name, device.address);

        const mappedDevice: BluetoothDevice = {
          id: device.address,
          name: device.name,
          address: device.address,
          bonded: device.bonded ?? false,
        };

        setConnectedDevice(mappedDevice);
        setError(null);

        return mappedDevice;
      } catch (err: any) {
        console.error("CONNECTION ERROR:", err);
        setError(err?.message ?? "Gagal terhubung ke perangkat.");
      }
    },
    [cleanupScan],
  );

  // ======================
  // DISCONNECT FROM DEVICE
  // ======================

  const disconnectFromDevice = useCallback(async () => {
    const RNBluetoothClassic = RNBluetoothClassicRef.current;

    const address = connectedDevice?.address;
    if (!address) return;

    // Even if native disconnect fails (e.g. device already rebooted),
    // we want UI/state to be consistent: treat "not connected" as disconnected.
    if (!RNBluetoothClassic) {
      setConnectedDevice(null);
      return;
    }

    try {
      console.log("DISCONNECTING FROM:", address);

      try {
        await RNBluetoothClassic.disconnectFromDevice(address);
      } catch (err: any) {
        // If it is already disconnected, ensure state is cleared.
        try {
          const stillConnected =
            await RNBluetoothClassic.isDeviceConnected(address);
          if (stillConnected) {
            throw err;
          }
        } catch {
          // If we can't confirm, we still clear local state to avoid stale UI.
        }
      }

      setConnectedDevice(null);
      setError(null);

      console.log("DISCONNECTED (or already disconnected)");
    } catch (err: any) {
      console.error("DISCONNECT ERROR:", err);
      setError(err?.message ?? "Gagal memutus koneksi.");
      // Avoid leaving a stale connected state around.
      setConnectedDevice(null);
    }
  }, [connectedDevice]);

  // ======================
  // RESET BLUETOOTH STATE
  // ======================

  const resetBluetooth = useCallback(async () => {
    const RNBluetoothClassic = RNBluetoothClassicRef.current;

    try {
      await cleanupScan();
    } catch {
      // ignore
    }

    const address = connectedDevice?.address;
    if (RNBluetoothClassic && address) {
      try {
        await RNBluetoothClassic.disconnectFromDevice(address);
      } catch {
        // ignore (device may already be gone)
      }
    }

    setConnectedDevice(null);
    setDevices([]);
    setPairedDevices([]);
    setError(null);

    if (RNBluetoothClassic) {
      try {
        const enabled = await RNBluetoothClassic.isBluetoothEnabled();
        setIsBluetoothEnabled(enabled);
      } catch {
        // ignore
      }
    }
  }, [cleanupScan, connectedDevice]);

  // ======================
  // SEND DATA
  // ======================

  const sendData = useCallback(
    async (data: string): Promise<boolean> => {
      const RNBluetoothClassic = RNBluetoothClassicRef.current;

      if (!RNBluetoothClassic || !connectedDevice) {
        setError("Tidak ada perangkat yang terhubung.");
        return false;
      }

      try {
        console.log("SENDING DATA:", data);

        const success = await RNBluetoothClassic.writeToDevice(
          connectedDevice.address,
          data,
        );

        console.log("SEND RESULT:", success);
        return success;
      } catch (err: any) {
        console.error("SEND ERROR:", err);
        setError(err?.message ?? "Gagal mengirim data.");
        return false;
      }
    },
    [connectedDevice],
  );

  return {
    isScanning,
    isConnected,
    devices,
    pairedDevices,
    connectedDevice,
    error,
    isBluetoothEnabled,
    startScan,
    stopScan,
    getPairedDevices,
    connectToDevice,
    disconnectFromDevice,
    resetBluetooth,
    sendData,
    enableBluetooth,
  };
};

export default useBluetooth;
