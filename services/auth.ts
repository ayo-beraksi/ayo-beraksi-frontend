import { apiRequest } from "./api";
import { Session, setSession } from "./token-store";

export type LoginResponse = {
  message: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  expiresAt: number;
  uid: string;
  user: {
    id: string;
    email: string | null;
    name: string | null;
  };
};

export async function login(email: string, password: string): Promise<Session> {
  const data = await apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: { email, password },
  });

  const session: Session = {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresAt: data.expiresAt,
    user: {
      id: data.user.id,
      email: data.user.email,
      name: data.user.name,
    },
  };

  await setSession(session);
  return session;
}

export async function register(email: string, password: string, name: string): Promise<void> {
  await apiRequest("/api/auth/register", {
    method: "POST",
    auth: false,
    body: { email, password, name },
  });
}
