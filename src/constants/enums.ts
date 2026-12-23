export type Tone = "info" | "success" | "warning" | "danger" | "muted" | "violet";
export interface EnumItem {
  code: string;
  name: string;
  tone: Tone;
}

const e = (items: [string, string, Tone][]): Record<string, EnumItem> =>
  Object.fromEntries(items.map(([code, name, tone]) => [code, { code, name, tone }]));

export const LEAD_STATUS = e([
  ["new", "Mới", "info"],
  ["contacted", "Đã liên hệ", "muted"],
  ["qualified", "Đủ điều kiện", "success"],
  ["nurturing", "Nuôi dưỡng", "warning"],
  ["disqualified", "Đã loại", "danger"],
  ["converted", "Đã chuyển đổi", "violet"],
]);

export const LEAD_RATING = e([
  ["hot", "Nóng", "danger"],
  ["warm", "Ấm", "warning"],
  ["cold", "Lạnh", "info"],
]);

export const OPPORTUNITY_STATUS = e([
  ["open", "Đang mở", "info"],
  ["won", "Thắng", "success"],
  ["lost", "Thua", "danger"],
]);

export const CUSTOMER_TYPE = e([
  ["company", "Doanh nghiệp", "info"],
  ["individual", "Cá nhân", "muted"],
]);

export const label = (items: Record<string, EnumItem>, code?: string | null) =>
  (code && items[code]?.name) || code || "—";

/** Các bước chuyển trạng thái tiềm năng hợp lệ — khớp lead.rules.ts bên crm-api. */
export const LEAD_TRANSITIONS: Record<string, string[]> = {
  new: ["contacted", "qualified", "nurturing", "disqualified", "converted"],
  contacted: ["qualified", "nurturing", "disqualified", "converted"],
  qualified: ["nurturing", "disqualified", "converted"],
  nurturing: ["contacted", "qualified", "disqualified", "converted"],
  disqualified: ["contacted"],
  converted: [],
};
