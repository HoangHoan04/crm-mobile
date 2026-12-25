import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { AppState } from "react-native";
import Toast from "react-native-toast-message";
import { create } from "zustand";
import { EP } from "@/services/endpoints";
import { flushQueue, type Job, queue } from "@/services/offlineQueue";
import { prefetchOrderCatalog } from "./channel";

/** Việc đang chờ gửi, dùng chung cho mọi màn hình. */
export const usePendingJobs = create<{
  jobs: Job[];
  reload: () => Promise<void>;
}>((set) => ({
  jobs: [],
  reload: async () => set({ jobs: await queue.list() }),
}));

/** Gửi hàng đợi rồi làm mới các danh sách liên quan. */
export function useSyncQueue() {
  const qc = useQueryClient();
  return useCallback(async () => {
    const r = await flushQueue();
    await usePendingJobs.getState().reload();
    if (r.sent)
      Toast.show({ type: "success", text1: `Đã đồng bộ ${r.sent} thao tác` });
    r.failed.forEach((f) =>
      Toast.show({ type: "error", text1: "Máy chủ từ chối", text2: f }),
    );
    if (r.sent) {
      void qc.invalidateQueries({ queryKey: [EP.ROUTE.MY_DAY] });
      void qc.invalidateQueries({ queryKey: [EP.DIST_ORDER.PAGINATION] });
    }
  }, [qc]);
}

/** Chạy nền khi đã đăng nhập: gửi lại lúc mở app và mỗi phút khi còn việc chờ. */
export function useOfflineSync(userId?: string) {
  const sync = useSyncQueue();
  const qc = useQueryClient();
  useEffect(() => {
    if (!userId) return;
    void sync();
    // Vai trò không lấy đơn điểm bán thì máy chủ từ chối, không cần báo.
    void prefetchOrderCatalog(qc).catch(() => {});
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void sync();
    });
    const timer = setInterval(() => {
      if (usePendingJobs.getState().jobs.some((j) => !j.error)) void sync();
    }, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, [userId, sync, qc]);
}
