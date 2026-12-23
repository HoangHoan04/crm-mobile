export const money = (v?: number | string | null) =>
  v === null || v === undefined || v === ""
    ? "—"
    : `${Math.round(Number(v)).toLocaleString("vi-VN")} ₫`;

export const shortMoney = (v?: number | string | null) => {
  const n = Number(v || 0);
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(1).replace(".", ",")} tỷ`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1).replace(".", ",")} tr`;
  return n.toLocaleString("vi-VN");
};

export const percent = (v?: number | string | null) =>
  v === null || v === undefined ? "—" : `${Number(v)}%`;

const pad = (n: number) => String(n).padStart(2, "0");

export const dmy = (v?: string | Date | null) => {
  if (!v) return "—";
  const d =
    typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)
      ? new Date(`${v}T00:00:00`)
      : new Date(v);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const dmyhm = (v?: string | Date | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return `${dmy(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** yyyy-mm-dd theo giờ máy. */
export const ymd = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (days: number, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d;
};

export const isOverdue = (dueAt?: string | null, doneAt?: string | null) =>
  !doneAt && !!dueAt && new Date(dueAt).getTime() < Date.now();
