import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { useNavigate } from "react-router-dom";
import { ENDPOINTS } from "../config";
import { http } from "../lib/http";
import { registerOnUnauthorized } from "../authBus";

export interface AuthUser {
  id?: string;
  userName?: string;
  email?: string;
}

export interface LoginInput {
  userName?: string;
  email?: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthed: boolean;
  authReady: boolean;                           
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
}

const AuthCtx = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

function decodeJwt<T = any>(token: string): T | null {
  try {
    const base64 = token.split(".")[1];
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch {
    return null;
  }
}

function extractUserFromPayload(p: any): AuthUser {
  if (!p) return {};
  const id =
    p.sub ||
    p.nameid ||
    p["nameid"] ||
    p["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  const userName =
    p.unique_name ||
    p.name ||
    p["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"];

  const email =
    p.email ||
    p["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"];

  return { id, userName, email };
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true); 

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    registerOnUnauthorized(logout);
  }, [logout]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");

      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
      } else if (token) {
        const payload = decodeJwt<any>(token);
        const u = extractUserFromPayload(payload || {});
        if (u.id || u.userName) {
          setUser(u);
        } else {
          localStorage.removeItem("token");
        }
      }
    } finally {
      setLoading(false); 
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "token" && !e.newValue) {
        setUser(null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const body = {
        userName: input.userName || input.email,
        password: input.password,
      };

      const res = await http<{ token: string }>("POST", ENDPOINTS.login, body);

      if (!res?.token) {
        throw new Error("Login failed: missing token");
      }

      localStorage.setItem("token", res.token);

      const payload = decodeJwt<any>(res.token);
      const u = extractUserFromPayload(payload || {});
      const finalUser: AuthUser = {
        id: u.id,
        userName: u.userName || input.userName || input.email || "user",
        email: u.email,
      };

      localStorage.setItem("user", JSON.stringify(finalUser));
      setUser(finalUser);

      navigate("/HomePage", { replace: true });
    },
    [navigate]
  );

  const isAuthed = !!user?.id && !!localStorage.getItem("token");
  const authReady = !loading; 

  const ctxValue = useMemo(
    () => ({
      user,
      isAuthed,
      authReady,
      login,
      logout,
    }),
    [user, isAuthed, authReady, login, logout]
  );


  return <AuthCtx.Provider value={ctxValue}>{children}</AuthCtx.Provider>;
}
