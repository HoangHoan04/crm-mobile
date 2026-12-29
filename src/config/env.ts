/** Địa chỉ thoho-crm-api. Đặt EXPO_PUBLIC_API_URL trong .env (xem .env.example). */
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:4041"
).replace(/\/$/, "");
export const REQUEST_TIMEOUT = 30000;
