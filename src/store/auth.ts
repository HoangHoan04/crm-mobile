import { create } from "zustand";
import { api, ensureTokenId, setSessionExpiredHandler } from "@/services/api";
import { EP } from "@/services/endpoints";
import { clearOfflineCopies } from "@/services/offlineCache";
import { unregisterPush } from "@/services/push";
import { KEYS, storage } from "@/services/storage";
import type { AuthUser } from "@/types/crm";

interface AuthState {
  ready: boolean;
  user: AuthUser | null;
  bootstrap: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  markPasswordChanged: () => Promise<void>;
}

const clear = async () => {
  await Promise.all([
    storage.remove(KEYS.accessToken),
    storage.remove(KEYS.refreshToken),
    storage.remove(KEYS.user),
  ]);
};

export const useAuth = create<AuthState>((set, get) => ({
  ready: false,
  user: null,

  bootstrap: async () => {
    const [token, rawUser] = await Promise.all([
      storage.get(KEYS.accessToken),
      storage.get(KEYS.user),
    ]);
    let user: AuthUser | null = null;
    try {
      user = token && rawUser ? (JSON.parse(rawUser) as AuthUser) : null;
    } catch {
      user = null;
    }
    set({ ready: true, user });
  },

  login: async (username, password) => {
    await ensureTokenId();
    const res = await api.post(EP.AUTH.LOGIN, { username, password });
    const { accessToken, refreshToken, user } = res.data;
    await storage.set(KEYS.accessToken, accessToken);
    await storage.set(KEYS.refreshToken, refreshToken);
    await storage.set(KEYS.user, JSON.stringify(user));
    set({ user });
  },

  markPasswordChanged: async () => {
    const u = get().user;
    if (!u) return;
    const user = { ...u, mustChangePassword: false };
    await storage.set(KEYS.user, JSON.stringify(user));
    set({ user });
  },

  logout: async () => {
    await unregisterPush();
    try {
      await api.post(EP.AUTH.LOGOUT);
    } catch {
      /* vẫn xóa phiên trên máy dù mạng lỗi */
    }
    await clear();
    await clearOfflineCopies();
    set({ user: null });
  },
}));

setSessionExpiredHandler(() => {
  void clear().then(() => useAuth.setState({ user: null }));
});
