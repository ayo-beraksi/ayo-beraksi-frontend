import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import * as authService from "@/services/auth";
import { clearSession, getSession, Session, setSession } from "@/services/token-store";

type AuthContextValue = {
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  setSession: (session: Session | null) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrate = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = await getSession();
      setSessionState(stored);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await authService.login(email, password);
    setSessionState(next);
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setSessionState(null);
  }, []);

  const setSessionFn = useCallback(async (next: Session | null) => {
    if (!next) {
      await clearSession();
      setSessionState(null);
      return;
    }

    await setSession(next);
    setSessionState(next);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session, isLoading, signIn, signOut, hydrate, setSession: setSessionFn }),
    [session, isLoading, signIn, signOut, hydrate, setSessionFn],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
