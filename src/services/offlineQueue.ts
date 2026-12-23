import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { api, http } from "./api";
import { EP } from "./endpoints";

/**
 * Hàng đợi check-in/check-out khi mất mạng (QT-42).
 * Mỗi check-in mang clientRef do máy sinh; gửi lại nhiều lần máy chủ không tạo trùng.
 * Check-out đi sau check-in cùng clientRef, ảnh chụp lúc mất mạng được tải lên khi có mạng.
 */
export interface LocalPhoto {
  category: string;
  uri: string;
  name?: string;
  mimeType?: string;
  url?: string;
}
export type Job =
  | {
      kind: "check-in";
      ref: string;
      body: Record<string, unknown>;
      label: string;
      at: string;
    }
  | {
      kind: "check-out";
      ref: string;
      visitId?: string;
      body: Record<string, unknown> & { photos?: LocalPhoto[] };
      label: string;
      at: string;
    };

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

export const queue = {
  list: () => read<Job[]>(KEY, []),
  async add(job: Job) {
    const jobs = await read<Job[]>(KEY, []);
    jobs.push(job);
    await write(KEY, jobs);
  },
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

export const isNetworkError = (e: unknown) => {
  const m = (e as Error)?.message ?? "";
  return (
    m.startsWith("Không kết nối được máy chủ") ||
    m.includes("quá lâu") ||
    m === "Network Error"
  );
};

/** Tải một ảnh lên máy chủ, trả về đường dẫn. */
export async function uploadPhoto(p: LocalPhoto): Promise<string> {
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
  const res = await api.post<{ data: { url: string } }>(EP.ROUTE.UPLOAD, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data.url;
}

export async function sendCheckIn(body: Record<string, unknown>) {
  const r = await http.post<{
    message: string;
    data: { id: string; abnormal?: boolean; distanceMeters?: number };
  }>(EP.ROUTE.CHECK_IN, body);
  if (body.clientRef) await queue.remember(String(body.clientRef), r.data.id);
  return r;
}

export async function sendCheckOut(visitId: string, body: Job["body"]) {
  const photos: { category: string; url: string }[] = [];
  for (const p of (body.photos as LocalPhoto[] | undefined) ?? [])
    photos.push({ category: p.category, url: p.url ?? (await uploadPhoto(p)) });
  return http.put<{ message: string }>(EP.ROUTE.CHECK_OUT(visitId), {
    ...body,
    photos,
  });
}

/** Gửi lần lượt; gặp mất mạng thì dừng, lỗi nghiệp vụ thì bỏ việc đó và báo lại. */
export async function flushQueue(): Promise<{
  sent: number;
  failed: string[];
  left: number;
}> {
  const jobs = await queue.list();
  const failed: string[] = [];
  let sent = 0;
  const rest: Job[] = [];
  let stop = false;
  for (const job of jobs) {
    if (stop) {
      rest.push(job);
      continue;
    }
    try {
      if (job.kind === "check-in") await sendCheckIn(job.body);
      else {
        const id = job.visitId ?? (await queue.visitIdOf(job.ref));
        if (!id) {
          rest.push(job);
          continue;
        }
        await sendCheckOut(id, job.body);
      }
      sent++;
    } catch (e) {
      if (isNetworkError(e)) {
        stop = true;
        rest.push(job);
      } else failed.push(`${job.label}: ${(e as Error).message}`);
    }
  }
  await write(KEY, rest);
  return { sent, failed, left: rest.length };
}
