import React, { createContext, useContext } from "react";

import useBluetoothInternal from "@/hooks/use-ble";

// Share the same shape as the underlying hook
export type BluetoothContextValue = ReturnType<typeof useBluetoothInternal>;

const BluetoothContext = createContext<BluetoothContextValue | null>(null);

export function BluetoothProvider({ children }: { children: React.ReactNode }) {
  const bluetooth = useBluetoothInternal();

  return (
    <BluetoothContext.Provider value={bluetooth}>
      {children}
    </BluetoothContext.Provider>
  );
}

export function useBluetooth() {
  const ctx = useContext(BluetoothContext);
  if (!ctx) {
    throw new Error("useBluetooth must be used within BluetoothProvider");
  }
  return ctx;
}
