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
  REASON_OPTIONS: (appliesTo: string) =>
    `${A}/reason-codes/select-box/${appliesTo}`,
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
  PRODUCT_OPTIONS: `${A}/products/select-box`,
  PAYMENT_TERM_OPTIONS: `${A}/payment-terms/select-box`,
  QUOTATION: {
    ROOT: `${A}/quotations`,
    PAGINATION: `${A}/quotations/pagination`,
    PREVIEW: `${A}/quotations/preview`,
    DETAIL: (id: string) => `${A}/quotations/${id}`,
    ACTION: (id: string, action: string) => `${A}/quotations/${id}/${action}`,
  },
  ORDER: {
    PAGINATION: `${A}/sales-orders/pagination`,
    DETAIL: (id: string) => `${A}/sales-orders/${id}`,
    ACTION: (id: string, action: string) => `${A}/sales-orders/${id}/${action}`,
  },
  TICKET: {
    ROOT: `${A}/tickets`,
    PAGINATION: `${A}/tickets/pagination`,
    MY_SUMMARY: `${A}/tickets/summary/mine`,
    DETAIL: (id: string) => `${A}/tickets/${id}`,
    ACTION: (id: string, action: string) => `${A}/tickets/${id}/${action}`,
    COMMENTS: (id: string) => `${A}/tickets/${id}/comments`,
  },
  CONSENT: {
    SUBJECT: (type: string, id: string) =>
      `${A}/consents/subject/${type}/${id}`,
    GRANT: `${A}/consents/grant`,
    REVOKE: `${A}/consents/revoke`,
  },
  DIST_ORDER: {
    ROOT: `${A}/distributor-orders`,
    PAGINATION: `${A}/distributor-orders/pagination`,
    DISTRIBUTORS: `${A}/distributor-orders/distributor-options`,
    OUTLETS: (id: string) => `${A}/distributor-orders/outlet-options/${id}`,
    DETAIL: (id: string) => `${A}/distributor-orders/${id}`,
    ACTION: (id: string, a: string) => `${A}/distributor-orders/${id}/${a}`,
  },
  NOTIFICATION: {
    DEVICES: `${A}/notifications/devices`,
    REMOVE_DEVICE: `${A}/notifications/devices/remove`,
    PAGINATION: `${A}/notifications/pagination`,
    UNREAD: `${A}/notifications/unread-count`,
    READ: (id: string) => `${A}/notifications/${id}/read`,
    READ_ALL: `${A}/notifications/read-all`,
  },
  // CRM-09..13
  ACTIVITY: {
    PAGINATION: `${A}/activities/pagination`,
    ROOT: `${A}/activities`,
    MINE: `${A}/activities/summary/mine`,
    COMPLETE: (id: string) => `${A}/activities/${id}/complete`,
  },
  ROUTE: {
    MY_DAY: `${A}/routes/my-day`,
    CHECK_IN: `${A}/visits/check-in`,
    CHECK_OUT: (id: string) => `${A}/visits/${id}/check-out`,
    UPLOAD: `${A}/files/upload`,
  },
  INVOICE: {
    PAGINATION: `${A}/invoices/pagination`,
    NOTES: `${A}/invoices/notes`,
    CUSTOMER_NOTES: (id: string) => `${A}/invoices/notes/${id}`,
  },
  LOYALTY_BALANCE: (id: string) => `${A}/loyalty/balance/${id}`,
  RFM_CUSTOMER: (id: string) => `${A}/rfm/customer/${id}`,
  TARGET_PROGRESS: (period: string, metric: string) =>
    `${A}/sales-targets/progress?period=${period}&metric=${metric}`,
  COMMISSION: {
    PERIOD: (p: string) => `${A}/commissions/period/${p}`,
    CONFIRM: `${A}/commissions/confirm`,
    DISPUTE: (p: string) => `${A}/commissions/dispute/${p}`,
  },
};
