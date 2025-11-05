import { api, saveAuth, clearAuth } from "./client";
import type { LoginResponse } from "../types";

export async function login(email: string, password: string) {
  const { data } = await api.post<LoginResponse>("/login", { email, password });

  const token = data.accessToken ?? (data as any).token;
  if (!token) throw new Error("No access token in response");

  saveAuth(token, data.refreshToken, data.expiresIn);
  return data;
}

export async function logout() {
  try { await api.post("/logout"); } catch {}
  clearAuth();
}
