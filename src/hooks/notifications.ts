import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type Href, router } from "expo-router";
import { useEffect } from "react";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import { pushSupported, registerPush } from "@/services/push";
import type { Page } from "@/types/crm";

export interface Notice {
  id: string;
  kind: string;
  title: string;
  body?: string;
  refType?: string;
  refId?: string;
  readAt?: string;
  createdDate: string;
}

/** Màn hình ứng với đối tượng của thông báo; loại chưa có màn hình trên điện thoại thì ở lại hộp thông báo. */
export function noticeHref(n: {
  refType?: string;
  refId?: string;
}): Href | null {
  if (n.refType === "activity") return "/activities";
  if (!n.refId) return null;
  switch (n.refType) {
    case "lead":
      return `/lead/${n.refId}`;
    case "opportunity":
      return `/opportunity/${n.refId}`;
    case "customer":
      return `/customer/${n.refId}`;
    case "quotation":
      return `/quotation/${n.refId}`;
    case "sales_order":
      return `/order/${n.refId}`;
    case "distributor_order":
      return `/dist-order/${n.refId}`;
    case "ticket":
      return `/ticket/${n.refId}`;
    default:
      return null;
  }
}

export const useNotices = () =>
  useInfiniteQuery({
    queryKey: [EP.NOTIFICATION.PAGINATION],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      http.post<Page<Notice>>(EP.NOTIFICATION.PAGINATION, {
        skip: pageParam,
        take: 20,
        where: {},
      }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.data.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

export const useUnreadCount = () =>
  useQuery({
    queryKey: [EP.NOTIFICATION.UNREAD],
    queryFn: () =>
      http.get<{ data: number }>(EP.NOTIFICATION.UNREAD).then((r) => r.data),
    refetchInterval: 60_000,
  });

/** Đánh dấu đã đọc một thông báo; không truyền mã thì đánh dấu tất cả. */
export const useMarkRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id?: string) =>
      http.put(id ? EP.NOTIFICATION.READ(id) : EP.NOTIFICATION.READ_ALL),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [EP.NOTIFICATION.PAGINATION] });
      void qc.invalidateQueries({ queryKey: [EP.NOTIFICATION.UNREAD] });
    },
  });
};

/** Nhận thông báo đẩy khi đã đăng nhập: đăng ký máy, hiện khi app đang mở, chạm vào thì mở đúng màn hình. */
export function usePush(userId?: string) {
  const qc = useQueryClient();
  const { mutate: markRead } = useMarkRead();
  useEffect(() => {
    if (!userId || !pushSupported) return;
    let stopped = false;
    let cleanup = () => {};
    void (async () => {
      const N = await import("expo-notifications");
      if (stopped) return;
      N.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
      const open = (data?: Record<string, unknown>) => {
        void N.clearLastNotificationResponseAsync();
        if (typeof data?.notificationId === "string")
          markRead(data.notificationId);
        router.push(noticeHref(data ?? {}) ?? "/notifications");
      };
      const subs = [
        N.addNotificationReceivedListener(() => {
          void qc.invalidateQueries({ queryKey: [EP.NOTIFICATION.UNREAD] });
          void qc.invalidateQueries({ queryKey: [EP.NOTIFICATION.PAGINATION] });
        }),
        N.addNotificationResponseReceivedListener((r) =>
          open(r.notification.request.content.data),
        ),
      ];
      cleanup = () => subs.forEach((s) => s.remove());
      // App được mở lên từ chính thông báo đó.
      const last = await N.getLastNotificationResponseAsync();
      if (last && !stopped) open(last.notification.request.content.data);
      await registerPush();
    })();
    return () => {
      stopped = true;
      cleanup();
    };
  }, [userId, qc, markRead]);
}
