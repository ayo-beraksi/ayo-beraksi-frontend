import * as SecureStore from "expo-secure-store";

export type StoredUser = {
  id: string;
  email: string | null;
  name: string | null;
};

export type Session = {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
  user?: StoredUser;
};

const KEYS = {
  accessToken: "mogi.accessToken",
  refreshToken: "mogi.refreshToken",
  expiresAt: "mogi.expiresAt",
  user: "mogi.user",
} as const;

async function setItem(key: string, value: string) {
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED,
  });
}

async function getItem(key: string) {
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string) {
  await SecureStore.deleteItemAsync(key);
}

export async function getSession(): Promise<Session | null> {
  const [accessToken, refreshToken] = await Promise.all([
    getItem(KEYS.accessToken),
    getItem(KEYS.refreshToken),
  ]);

  if (!accessToken || !refreshToken) return null;

  const [expiresAtRaw, userRaw] = await Promise.all([
    getItem(KEYS.expiresAt),
    getItem(KEYS.user),
  ]);

  const expiresAt = expiresAtRaw ? Number(expiresAtRaw) : undefined;
  const user = userRaw ? (JSON.parse(userRaw) as StoredUser) : undefined;

  return {
    accessToken,
    refreshToken,
    expiresAt: Number.isFinite(expiresAt) ? expiresAt : undefined,
    user,
  };
}

export async function setSession(session: Session): Promise<void> {
  await Promise.all([
    setItem(KEYS.accessToken, session.accessToken),
    setItem(KEYS.refreshToken, session.refreshToken),
    session.expiresAt !== undefined
      ? setItem(KEYS.expiresAt, String(session.expiresAt))
      : deleteItem(KEYS.expiresAt),
    session.user ? setItem(KEYS.user, JSON.stringify(session.user)) : deleteItem(KEYS.user),
  ]);
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    deleteItem(KEYS.accessToken),
    deleteItem(KEYS.refreshToken),
    deleteItem(KEYS.expiresAt),
    deleteItem(KEYS.user),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return getItem(KEYS.accessToken);
}

export async function getRefreshToken(): Promise<string | null> {
  return getItem(KEYS.refreshToken);
}
