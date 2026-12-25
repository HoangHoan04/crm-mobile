import AsyncStorage from "@react-native-async-storage/async-storage";
import { isNetworkError } from "./api";
import { KEYS, storage } from "./storage";

/**
 * Bản sao dữ liệu cho lúc mất mạng: có mạng thì lấy mới và lưu lại, mất mạng thì trả bản đã lưu.
 * Khóa theo người đăng nhập để hai người dùng chung máy không thấy dữ liệu của nhau.
 */
const PREFIX = "crm.cache.";

export async function currentUserId(): Promise<string> {
  try {
    return JSON.parse((await storage.get(KEYS.user)) ?? "{}").id ?? "";
  } catch {
    return "";
  }
}

export async function withOfflineCopy<T>(
  key: string,
  fetcher: () => Promise<T>,
): Promise<T> {
  const k = `${PREFIX}${await currentUserId()}.${key}`;
  try {
    const fresh = await fetcher();
    // Máy hết chỗ lưu thì vẫn dùng được dữ liệu vừa lấy.
    await AsyncStorage.setItem(k, JSON.stringify(fresh)).catch(() => {});
    return fresh;
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    const saved = await AsyncStorage.getItem(k).catch(() => null);
    if (!saved) throw e;
    return JSON.parse(saved) as T;
  }
}

/** Xóa dữ liệu khách hàng còn trên máy khi đăng xuất. Hàng đợi chưa gửi thì giữ lại. */
export async function clearOfflineCopies() {
  try {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith(PREFIX)));
  } catch {
    /* không chặn đăng xuất */
  }
}
