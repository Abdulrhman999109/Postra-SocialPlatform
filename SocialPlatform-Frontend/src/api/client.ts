import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import type { AuthState } from "../types";

const AUTH_KEY = "auth_state";

function getAuth(): AuthState | null {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? (JSON.parse(raw) as AuthState) : null;
}

export function saveAuth(token: string, refresh?: string, expiresIn?: number) {
  const state: AuthState = {
    accessToken: token,
    refreshToken: refresh,
    expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : undefined,
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(state));
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}

async function refreshIfNeeded() {
  const a = getAuth();
  if (!a?.refreshToken) return;
  // حدّث قبل الانتهاء بـ 30 ثانية
  if (a.expiresAt && Date.now() < a.expiresAt - 30_000) return;

  const { data } = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL}/refresh`,
    { refreshToken: a.refreshToken }
  );

  const newToken: string = data.accessToken ?? data.token;
  const expiresIn: number = data.expiresIn ?? 3600;
  saveAuth(newToken, data.refreshToken ?? a.refreshToken, expiresIn);
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Request interceptor: النوع الصحيح هو InternalAxiosRequestConfig
api.interceptors.request.use(
  async (cfg: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    await refreshIfNeeded();
    const a = getAuth();
    if (a?.accessToken) {
      // تأكد أن headers من نوع AxiosHeaders للتعيين الآمن
      if (!(cfg.headers instanceof AxiosHeaders)) {
        cfg.headers = new AxiosHeaders(cfg.headers);
      }
      cfg.headers.set("Authorization", `Bearer ${a.accessToken}`);
    }
    return cfg;
  }
);

// Response interceptor مع retry واحد بعد refresh
let refreshing = false;
api.interceptors.response.use(
  (r) => r,
  async (err: AxiosError) => {
    const resp = err.response;
    const original = err.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (resp?.status === 401 && !original?._retry) {
      const a = getAuth();
      if (a?.refreshToken && !refreshing) {
        refreshing = true;
        try {
          const { data } = await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/refresh`,
            { refreshToken: a.refreshToken }
          );
          const newToken: string = data.accessToken ?? data.token;
          const expiresIn: number = data.expiresIn ?? 3600;
          saveAuth(newToken, data.refreshToken ?? a.refreshToken, expiresIn);
        } finally {
          refreshing = false;
        }

        original._retry = true;

        const a2 = getAuth();
        if (a2?.accessToken) {
          if (!(original.headers instanceof AxiosHeaders)) {
            original.headers = new AxiosHeaders(original.headers);
          }
          original.headers.set("Authorization", `Bearer ${a2.accessToken}`);
        }
        return api(original);
      }
    }
    throw err;
  }
);
