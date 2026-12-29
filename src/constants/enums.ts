export type Tone =
  "info" | "success" | "warning" | "danger" | "muted" | "violet";
export interface EnumItem {
  code: string;
  name: string;
  tone: Tone;
}

const e = (items: [string, string, Tone][]): Record<string, EnumItem> =>
  Object.fromEntries(
    items.map(([code, name, tone]) => [code, { code, name, tone }]),
  );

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

/** Các bước chuyển trạng thái tiềm năng hợp lệ — khớp lead.rules.ts bên thoho-crm-api. */
export const LEAD_TRANSITIONS: Record<string, string[]> = {
  new: ["contacted", "qualified", "nurturing", "disqualified", "converted"],
  contacted: ["qualified", "nurturing", "disqualified", "converted"],
  qualified: ["nurturing", "disqualified", "converted"],
  nurturing: ["contacted", "qualified", "disqualified", "converted"],
  disqualified: ["contacted"],
  converted: [],
};

export const QUOTATION_STATUS = e([
  ["draft", "Nháp", "muted"],
  ["pending", "Chờ duyệt", "warning"],
  ["approved", "Đã duyệt", "info"],
  ["sent", "Đã gửi khách", "info"],
  ["accepted", "Khách chấp nhận", "success"],
  ["rejected", "Khách từ chối", "danger"],
  ["expired", "Hết hạn", "danger"],
  ["superseded", "Đã có bản mới", "muted"],
]);

export const ORDER_STATUS = e([
  ["draft", "Nháp", "muted"],
  ["confirmed", "Đã xác nhận", "info"],
  ["in_progress", "Đang giao", "info"],
  ["completed", "Hoàn thành", "success"],
  ["on_hold", "Tạm giữ", "warning"],
  ["closed", "Đã đóng", "muted"],
  ["cancelled", "Đã hủy", "danger"],
]);

export const DELIVERY_STATUS = e([
  ["none", "Chưa giao", "muted"],
  ["partial", "Giao một phần", "warning"],
  ["full", "Đã giao đủ", "success"],
]);

export const TICKET_STATUS = e([
  ["new", "Mới", "info"],
  ["in_progress", "Đang xử lý", "info"],
  ["waiting_customer", "Chờ khách", "warning"],
  ["resolved", "Đã giải quyết", "success"],
  ["closed", "Đã đóng", "muted"],
]);

export const TICKET_PRIORITY = e([
  ["urgent", "Khẩn", "danger"],
  ["high", "Cao", "warning"],
  ["normal", "Thường", "info"],
  ["low", "Thấp", "muted"],
]);

export const TICKET_TYPE = e([
  ["question", "Hỏi đáp", "info"],
  ["technical", "Kỹ thuật", "warning"],
  ["complaint", "Khiếu nại", "danger"],
  ["warranty", "Bảo hành", "violet"],
  ["return", "Đổi trả", "warning"],
  ["data_request", "Dữ liệu cá nhân", "muted"],
]);

export const TICKET_CHANNEL = e([
  ["phone", "Điện thoại", "muted"],
  ["email", "Email", "muted"],
  ["chat", "Chat", "muted"],
  ["portal", "Cổng khách hàng", "muted"],
  ["visit", "Tại quầy", "muted"],
]);

export const SLA_STATE = e([
  ["ok", "Trong hạn", "success"],
  ["warning", "Sắp quá hạn", "warning"],
  ["breached", "Quá hạn", "danger"],
  ["paused", "Tạm dừng", "muted"],
  ["met", "Đạt", "success"],
  ["missed", "Trễ", "danger"],
]);

export const DIST_ORDER_STATUS = e([
  ["draft", "Nháp", "muted"],
  ["confirmed", "Đã xác nhận", "info"],
  ["delivered", "Đã giao", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);

export const MSG_CHANNELS: [string, string][] = [
  ["sms", "Tin nhắn SMS"],
  ["call", "Gọi điện"],
  ["email", "Email"],
  ["zalo", "Zalo"],
];

// ---------- CRM-09..13 ----------
export const ACTIVITY_TYPE = e([
  ["call", "Gọi điện", "info"],
  ["meeting", "Gặp mặt", "violet"],
  ["task", "Việc cần làm", "muted"],
  ["email", "Email", "muted"],
  ["visit", "Ghé thăm", "success"],
]);
export const INVOICE_STATUS = e([
  ["requested", "Chờ ghi số", "warning"],
  ["issued", "Chưa thu", "info"],
  ["partially_paid", "Thu một phần", "violet"],
  ["paid", "Đã thu đủ", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const PHOTO_CATEGORY = e([
  ["shelf", "Kệ hàng", "info"],
  ["display", "Trưng bày", "success"],
  ["competitor", "Đối thủ", "warning"],
  ["receipt", "Chứng từ", "muted"],
  ["other", "Khác", "muted"],
]);
export const RFM_SEGMENT = e([
  ["best", "Khách tốt nhất", "success"],
  ["new", "Khách mới", "info"],
  ["regular", "Khách thường", "muted"],
  ["at_risk", "Có nguy cơ rời", "warning"],
  ["dormant", "Ngủ đông", "danger"],
]);
