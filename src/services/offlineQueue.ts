import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { api, http, isNetworkError } from "./api";
import { EP } from "./endpoints";
import { currentUserId } from "./offlineCache";
import type { Msg } from "@/types/crm";

export { isNetworkError };

/**
 * Hàng đợi check-in/check-out và đơn điểm bán khi mất mạng (QT-42).
 * Mỗi việc mang clientRef do máy sinh; gửi lại nhiều lần máy chủ không tạo trùng.
 * Check-out đi sau check-in cùng clientRef, ảnh chụp lúc mất mạng được tải lên khi có mạng.
 * Việc máy chủ từ chối được giữ lại kèm lý do để người dùng tự quyết định, không tự mất.
 */
export interface LocalPhoto {
  category: string;
  uri: string;
  name?: string;
  mimeType?: string;
  url?: string;
}
export interface DistOrderBody {
  distributorId: string;
  outletId: string;
  orderDate: string;
  clientRef: string;
  note?: string;
  lines: { productId: string; qty: number; unitPrice: number }[];
}

interface JobBase {
  ref: string;
  label: string;
  at: string;
  /** Người tạo; chỉ gửi khi chính người đó đang đăng nhập. */
  userId?: string;
  /** Lý do máy chủ từ chối; có giá trị thì không tự gửi lại. */
  error?: string;
}
export type Job = JobBase &
  (
    | { kind: "check-in"; body: Record<string, unknown> }
    | {
        kind: "check-out";
        visitId?: string;
        body: Record<string, unknown> & { photos?: LocalPhoto[] };
      }
    | { kind: "dist-order"; body: DistOrderBody }
  );

const KEY = "crm.offlineQueue";
const MAP = "crm.offlineVisitMap";

export const newRef = () =>
  `${Platform.OS}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

async function read<T>(k: string, def: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : def;
  } catch {
    return def;
  }
}
const write = (k: string, v: unknown) =>
  AsyncStorage.setItem(k, JSON.stringify(v));

const same = (a: Job, b: Job) => a.kind === b.kind && a.ref === b.ref;

/** Mọi lần sửa hàng đợi đi lần lượt, để việc mới thêm không bị lần gửi đang chạy ghi đè. */
let chain: Promise<unknown> = Promise.resolve();
const edit = (fn: (jobs: Job[]) => Job[]) => {
  const next = chain.then(async () =>
    write(KEY, fn(await read<Job[]>(KEY, []))),
  );
  chain = next.catch(() => {});
  return next;
};

export const queue = {
  /** Việc của người đang đăng nhập. */
  async list(): Promise<Job[]> {
    const me = await currentUserId();
    return (await read<Job[]>(KEY, [])).filter(
      (j) => !j.userId || j.userId === me,
    );
  },
  async add(job: Job) {
    const userId = await currentUserId();
    await edit((jobs) => [...jobs, { ...job, userId }]);
  },
  remove: (job: Job) => edit((jobs) => jobs.filter((j) => !same(j, job))),
  reject: (job: Job, error?: string) =>
    edit((jobs) => jobs.map((j) => (same(j, job) ? { ...j, error } : j))),
  /** Mã lượt ghé đã có trên máy chủ cho một clientRef (sau khi check-in đã gửi được). */
  async visitIdOf(ref: string) {
    const m = await read<Record<string, string>>(MAP, {});
    return m[ref];
  },
  async remember(ref: string, id: string) {
    const m = await read<Record<string, string>>(MAP, {});
    m[ref] = id;
    await write(MAP, m);
  },
};

async function photoForm(p: LocalPhoto) {
  const fd = new FormData();
  const name = p.name ?? `anh-${Date.now()}.jpg`;
  if (Platform.OS === "web") {
    const blob = await (await fetch(p.uri)).blob();
    fd.append("file", blob, name);
  } else {
    fd.append("file", {
      uri: p.uri,
      name,
      type: p.mimeType ?? "image/jpeg",
    } as unknown as Blob);
  }
  return fd;
}

/** Tải một ảnh lên máy chủ, trả về đường dẫn. */
export async function uploadPhoto(p: LocalPhoto): Promise<string> {
  const fd = await photoForm(p);
  const res = await api.post<{ data: { url: string } }>(EP.ROUTE.UPLOAD, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data.url;
}

export interface CardResult {
  fields: Record<
    "fullName" | "companyName" | "jobTitle" | "phone" | "email",
    string
  > &
    Record<string, string>;
  /** Trường chữ mờ, cần xem lại. */
  unsure: string[];
}

/** Gửi ảnh danh thiếp để đọc; ảnh không được lưu lại (K-20). */
export async function readBusinessCard(p: LocalPhoto): Promise<CardResult> {
  const res = await api.post<{ data: CardResult }>(
    EP.AI.CARD,
    await photoForm(p),
    { headers: { "Content-Type": "multipart/form-data" }, timeout: 130_000 },
  );
  return res.data.data;
}

export async function sendCheckIn(body: Record<string, unknown>) {
  const r = await http.post<{
    message: string;
    data: { id: string; abnormal?: boolean; distanceMeters?: number };
  }>(EP.ROUTE.CHECK_IN, body);
  if (body.clientRef) await queue.remember(String(body.clientRef), r.data.id);
  return r;
}

export const sendDistOrder = (body: DistOrderBody) =>
  http.post<Msg<{ id: string; outOfTerritory: boolean }>>(
    EP.DIST_ORDER.ROOT,
    body,
  );

export async function sendCheckOut(
  visitId: string,
  body: Record<string, unknown> & { photos?: LocalPhoto[] },
) {
  const photos: { category: string; url: string }[] = [];
  for (const p of body.photos ?? [])
    photos.push({ category: p.category, url: p.url ?? (await uploadPhoto(p)) });
  return http.put<{ message: string }>(EP.ROUTE.CHECK_OUT(visitId), {
    ...body,
    photos,
  });
}

export interface FlushResult {
  sent: number;
  failed: string[];
  left: number;
}

let flushing: Promise<FlushResult> | null = null;

/** Gửi lần lượt; gặp mất mạng thì dừng, máy chủ từ chối thì giữ lại kèm lý do. Gọi chồng nhau dùng chung một lần gửi. */
export const flushQueue = () =>
  (flushing ??= doFlush().finally(() => (flushing = null)));

async function doFlush(): Promise<FlushResult> {
  const failed: string[] = [];
  let sent = 0;
  for (const job of await queue.list()) {
    if (job.error) continue;
    try {
      if (job.kind === "check-in") await sendCheckIn(job.body);
      else if (job.kind === "dist-order") await sendDistOrder(job.body);
      else {
        const id = job.visitId ?? (await queue.visitIdOf(job.ref));
        if (!id) throw new Error("Check-in của lượt này chưa gửi được");
        await sendCheckOut(id, job.body);
      }
      await queue.remove(job);
      sent++;
    } catch (e) {
      if (isNetworkError(e)) break;
      const reason = (e as Error).message;
      await queue.reject(job, reason);
      failed.push(`${job.label}: ${reason}`);
    }
  }
  return { sent, failed, left: (await queue.list()).length };
}
