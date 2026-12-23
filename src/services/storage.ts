import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/** Lưu token an toàn: SecureStore trên điện thoại, localStorage khi chạy web để thử. */
export const storage = {
  async get(key: string) {
    if (Platform.OS === "web")
      return globalThis.localStorage?.getItem(key) ?? null;
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string) {
    if (Platform.OS === "web")
      return globalThis.localStorage?.setItem(key, value);
    return SecureStore.setItemAsync(key, value);
  },
  async remove(key: string) {
    if (Platform.OS === "web") return globalThis.localStorage?.removeItem(key);
    return SecureStore.deleteItemAsync(key);
  },
};

export const KEYS = {
  accessToken: "crm.accessToken",
  refreshToken: "crm.refreshToken",
  tokenId: "crm.tokenId",
  user: "crm.user",
} as const;
