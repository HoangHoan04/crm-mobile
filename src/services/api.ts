import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_URL, REQUEST_TIMEOUT } from "@/config/env";
import { EP } from "./endpoints";
import { KEYS, storage } from "./storage";

/**
 * Client gọi thoho-crm-api. Giống api.service của picksport-admin:
 * gắn Bearer + tokenid, gặp 401 thì refresh một lần rồi gọi lại, refresh hỏng thì đăng xuất.
 */
export const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
    "x-lang": "vi",
    "x-client": "mobile",
  },
});

let onSessionExpired: (() => void) | null = null;
export const setSessionExpiredHandler = (fn: () => void) => {
  onSessionExpired = fn;
};

/** Mã thiết bị do API cấp, dùng làm header tokenid cho mọi request. */
export async function ensureTokenId(): Promise<string> {
  const existing = await storage.get(KEYS.tokenId);
  if (existing) return existing;
  const res = await axios.get(`${API_URL}${EP.AUTH.TOKEN_ID}`, {
    timeout: REQUEST_TIMEOUT,
  });
  const raw = res.data;
  const tokenId: string =
    typeof raw === "string" ? raw : (raw?.tokenId ?? raw?.data);
  if (!tokenId) throw new Error("Không lấy được mã thiết bị từ máy chủ");
  await storage.set(KEYS.tokenId, tokenId);
  return tokenId;
}

api.interceptors.request.use(async (config) => {
  const [token, tokenId] = await Promise.all([
    storage.get(KEYS.accessToken),
    storage.get(KEYS.tokenId),
  ]);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (tokenId) config.headers.tokenid = tokenId;
  return config;
});

let refreshing: Promise<boolean> | null = null;

async function refresh(): Promise<boolean> {
  const [refreshToken, tokenId] = await Promise.all([
    storage.get(KEYS.refreshToken),
    storage.get(KEYS.tokenId),
  ]);
  if (!refreshToken || !tokenId) return false;
  try {
    const res = await axios.post(
      `${API_URL}${EP.AUTH.REFRESH}`,
      { refreshToken },
      {
        headers: { tokenid: tokenId, "x-client": "mobile" },
        timeout: REQUEST_TIMEOUT,
      },
    );
    await storage.set(KEYS.accessToken, res.data.accessToken);
    await storage.set(KEYS.refreshToken, res.data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<any>) => {
    const original = error.config as
      (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const isAuthCall =
      original?.url?.includes("/auth/login") ||
      original?.url?.includes("/auth/refresh-token");
    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !isAuthCall
    ) {
      original._retried = true;
      refreshing ??= refresh().finally(() => (refreshing = null));
      if (await refreshing) return api(original);
      onSessionExpired?.();
    }
    return Promise.reject(new Error(errorMessage(error)));
  },
);

export function errorMessage(error: unknown): string {
  const e = error as AxiosError<any>;
  const msg = e?.response?.data?.message;
  if (typeof msg === "string" && msg) {
    // Lỗi validate của API trả về JSON dạng chuỗi: {"field":" must be ..."}
    if (msg.startsWith("{")) {
      try {
        return Object.entries(JSON.parse(msg))
          .map(([k, v]) => `${k}${v}`)
          .join("; ");
      } catch {
        return msg;
      }
    }
    return msg;
  }
  if (Array.isArray(msg)) return msg.join(", ");
  if (e?.code === "ECONNABORTED") return "Máy chủ phản hồi quá lâu";
  if (!e?.response)
    return "Không kết nối được máy chủ. Kiểm tra mạng hoặc EXPO_PUBLIC_API_URL.";
  return e.message || "Có lỗi xảy ra";
}

export const isNetworkError = (e: unknown) => {
  const m = (e as Error)?.message ?? "";
  return (
    m.startsWith("Không kết nối được máy chủ") ||
    m.includes("quá lâu") ||
    m === "Network Error"
  );
};

export const http = {
  get: <T>(url: string) => api.get<T>(url).then((r) => r.data),
  post: <T>(url: string, body?: unknown) =>
    api.post<T>(url, body).then((r) => r.data),
  put: <T>(url: string, body?: unknown) =>
    api.put<T>(url, body).then((r) => r.data),
  patch: <T>(url: string, body?: unknown) =>
    api.patch<T>(url, body).then((r) => r.data),
};
