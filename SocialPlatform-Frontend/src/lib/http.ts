import { triggerUnauthorized } from "../authBus";

export const API_BASE = import.meta.env.VITE_API_BASE_URL;
export const apiUrl = (path: string) => `${API_BASE}${path}`;

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type HttpOpts = {
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

const httpCache = new Map<string, any>();

export type HttpError = {
  status: number;
  message: string;
  data: any;
};

export async function http<T = unknown>(
  method: HttpMethod,
  path: string,
  body?: unknown,
  opts: HttpOpts = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const url = apiUrl(path);
  const cacheKey = `${method}:${url}`;

  if (method === "GET" && httpCache.has(cacheKey)) {
    return httpCache.get(cacheKey) as T;
  }

  const res = await fetch(url, {
    method,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
    credentials: "include",
    body: isFormData
      ? (body as FormData)
      : body
      ? JSON.stringify(body)
      : undefined,
    signal: opts.signal,
  });

  if (res.status === 401) {
    triggerUnauthorized();
    throw <HttpError>{
      status: 401,
      message: "Unauthorized",
      data: null,
    };
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const ct = res.headers.get("content-type") || "";

  let data: any = text;
  const looksJson =
    ct.includes("application/json") || /^\s*[\[{]/.test(text);
  if (looksJson) {
    try {
      data = text ? JSON.parse(text) : undefined;
    } catch {
    }
  }

  if (!res.ok) {
    const message =
      typeof data === "string"
        ? (data || res.statusText || "Request failed")
        : data?.message || res.statusText || "Request failed";

    throw <HttpError>{
      status: res.status,
      message,
      data,
    };
  }

  if (method === "GET") {
    httpCache.set(cacheKey, data);
    setTimeout(() => httpCache.delete(cacheKey), 60_000);
  }

  return data as T;
}

export function ensureArray<T = unknown>(x: unknown): T[] {
  if (Array.isArray(x)) return x as T[];
  if (!x || typeof x !== "object") return [];
  const v = x as Record<string, unknown>;
  if (Array.isArray(v.items)) return v.items as T[];
  if (Array.isArray(v.data)) return v.data as T[];
  const firstArray = Object.values(v).find(Array.isArray) as T[] | undefined;
  return firstArray || [];
}
