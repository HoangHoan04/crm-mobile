import Constants from "expo-constants";
import * as Device from "expo-device";
import { isRunningInExpoGo } from "expo";
import { Platform } from "react-native";
import { http } from "./api";
import { EP } from "./endpoints";
import { storage } from "./storage";

const TOKEN_KEY = "crm.pushToken";

/** Expo Go trên Android và trình duyệt không nhận được thông báo đẩy; khi đó chỉ dùng hộp thông báo trong app. */
export const pushSupported =
  Platform.OS !== "web" && Device.isDevice && !isRunningInExpoGo();

const projectId = (): string | undefined =>
  Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;

/**
 * Đăng ký máy này nhận thông báo cho người đang đăng nhập.
 * Chưa có mã dự án EAS, không được phép hoặc mất mạng thì bỏ qua, lần mở app sau thử lại.
 */
export async function registerPush(): Promise<void> {
  if (!pushSupported || !projectId()) return;
  try {
    const N = await import("expo-notifications");
    if (Platform.OS === "android")
      // Android 13 trở lên phải có kênh trước khi xin quyền và lấy mã.
      await N.setNotificationChannelAsync("default", {
        name: "Thông báo công việc",
        importance: N.AndroidImportance.HIGH,
      });
    let perm = await N.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain)
      perm = await N.requestPermissionsAsync();
    if (!perm.granted) return;
    const { data } = await N.getExpoPushTokenAsync({ projectId: projectId() });
    await http.post(EP.NOTIFICATION.DEVICES, {
      pushToken: data,
      platform: Platform.OS,
      deviceName: Device.modelName ?? undefined,
    });
    await storage.set(TOKEN_KEY, data);
  } catch (e) {
    console.warn("Chưa đăng ký được thông báo đẩy:", (e as Error).message);
  }
}

/** Gỡ máy này trước khi đăng xuất, để người sau không nhận thông báo của người trước. */
export async function unregisterPush(): Promise<void> {
  const pushToken = await storage.get(TOKEN_KEY);
  if (!pushToken) return;
  try {
    await http.post(EP.NOTIFICATION.REMOVE_DEVICE, { pushToken });
  } catch {
    /* mất mạng: máy chủ chuyển máy sang người đăng nhập kế tiếp */
  }
  await storage.remove(TOKEN_KEY);
}
