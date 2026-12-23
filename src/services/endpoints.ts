const A = "/api/admin";

export const EP = {
  AUTH: {
    LOGIN: `${A}/auth/login`,
    LOGOUT: `${A}/auth/logout`,
    REFRESH: `${A}/auth/refresh-token`,
    TOKEN_ID: `${A}/auth/get-token-id`,
    UPDATE_PASSWORD: `${A}/auth/update-password`,
  },
  LEAD_SOURCE_OPTIONS: `${A}/lead-sources/select-box`,
  STAGE_OPTIONS: `${A}/sales-stages/select-box`,
  REASON_OPTIONS: (appliesTo: string) => `${A}/reason-codes/select-box/${appliesTo}`,
  EMPLOYEE_OPTIONS: `${A}/employees/select-box`,
  CUSTOMER: {
    PAGINATION: `${A}/customers/pagination`,
    OPTIONS: `${A}/customers/select-box`,
    DETAIL: (id: string) => `${A}/customers/${id}`,
    ADD_CONTACT: (id: string) => `${A}/customers/${id}/contacts`,
    CHECK_DUPLICATE: `${A}/customers/check-duplicate`,
  },
  LEAD: {
    ROOT: `${A}/leads`,
    PAGINATION: `${A}/leads/pagination`,
    DETAIL: (id: string) => `${A}/leads/${id}`,
    CONTACTED: (id: string) => `${A}/leads/${id}/contacted`,
    QUALIFY: (id: string) => `${A}/leads/${id}/qualify`,
    NURTURE: (id: string) => `${A}/leads/${id}/nurture`,
    DISQUALIFY: (id: string) => `${A}/leads/${id}/disqualify`,
    CONVERT: (id: string) => `${A}/leads/${id}/convert`,
  },
  OPPORTUNITY: {
    ROOT: `${A}/opportunities`,
    PAGINATION: `${A}/opportunities/pagination`,
    FORECAST: `${A}/opportunities/forecast`,
    DETAIL: (id: string) => `${A}/opportunities/${id}`,
    STAGE: (id: string) => `${A}/opportunities/${id}/stage`,
    CLOSE_DATE: (id: string) => `${A}/opportunities/${id}/close-date`,
    WON: (id: string) => `${A}/opportunities/${id}/won`,
    LOST: (id: string) => `${A}/opportunities/${id}/lost`,
  },
};
