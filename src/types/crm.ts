export interface Base {
  id: string;
  createdDate: string;
  updatedDate?: string;
  isActive?: boolean;
}

export interface Option {
  label: string;
  value: string;
  code?: string;
}

export interface StageOption extends Option {
  name: string;
  stageOrder: number;
  stageType: "open" | "won" | "lost";
  probability: string | number;
}

export interface EmployeeRef {
  id: string;
  code: string;
  fullName: string;
}

export interface Page<T> {
  data: T[];
  total: number;
}

export interface Msg<T = unknown> {
  message: string;
  data?: T;
}

export interface DuplicateMatch {
  source: "customer" | "contact" | "lead";
  id: string;
  code?: string;
  name: string;
  matchedBy: ("phone" | "email" | "taxCode")[];
}

export interface Contact extends Base {
  customerId: string | null;
  fullName: string;
  jobTitle?: string;
  phone?: string;
  email?: string;
  isPrimary: boolean;
}

export interface Customer extends Base {
  code: string;
  name: string;
  customerType: "company" | "individual";
  taxCode?: string;
  phone?: string;
  email?: string;
  address?: string;
  ownerEmployeeId: string;
  ownerEmployee?: EmployeeRef;
  contacts?: Contact[];
}

export interface Lead extends Base {
  code: string;
  fullName: string;
  companyName?: string;
  jobTitle?: string;
  phone?: string;
  email?: string;
  need?: string;
  expectedAmount?: string | number;
  leadSourceId: string;
  ownerEmployeeId?: string;
  rating?: string;
  status: string;
  nurtureUntil?: string;
  firstContactDueAt?: string;
  firstContactedAt?: string;
  convertedCustomerId?: string;
  convertedOpportunityId?: string;
  leadSource?: { name: string };
  ownerEmployee?: EmployeeRef;
  disqualifyReason?: { name: string };
  duplicates?: DuplicateMatch[];
}

export interface StageLog {
  id: string;
  fromStageId?: string;
  toStageId: string;
  changedAt: string;
  amount: string | number;
  probability: string | number;
  note?: string;
}

export interface Opportunity extends Base {
  code: string;
  name: string;
  customerId: string;
  contactId?: string;
  salesStageId: string;
  amount: string | number;
  probability: string | number;
  weightedAmount?: number;
  expectedCloseDate: string;
  closeDateChangeCount: number;
  nextStep?: string;
  nextStepDate?: string;
  status: "open" | "won" | "lost";
  competitor?: string;
  customer?: Customer;
  contact?: Contact;
  salesStage?: { id: string; name: string };
  ownerEmployee?: EmployeeRef;
  lostReason?: { name: string };
  stageLogs?: StageLog[];
}

export interface ForecastBucket {
  month: string;
  count: number;
  pipeline: number;
  weighted: number;
  commit: number;
  bestCase: number;
  won: number;
}

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  isAdmin: boolean;
  employeeId: string | null;
  employeeCode?: string | null;
  mustChangePassword?: boolean;
}

export interface ProductOption extends Option {
  code: string;
  name: string;
  uomCode: string;
}

export interface DocLineInput {
  productId: string;
  qty: number;
  lineDiscountPercent?: number;
  listPrice?: number;
}

export interface QuotationPreview {
  grossAmount: number;
  lineDiscountAmount: number;
  orderDiscountAmount: number;
  netAmount: number;
  taxAmount: number;
  grandTotal: number;
  totalDiscountPercent: number;
  belowFloor: boolean;
  requiredApprovalLevel: number;
  lines: {
    listPrice: number;
    netAmount: number;
    belowFloor: boolean;
    floorPrice?: number | null;
  }[];
}

export interface QuotationLine {
  id: string;
  lineNo: number;
  description: string;
  uomCode: string;
  qty: string | number;
  listPrice: string | number;
  lineDiscountPercent: string | number;
  netAmount: string | number;
}

export interface ApprovalLog {
  id: string;
  action: string;
  actorName?: string;
  actedAt: string;
  comment?: string;
}

export interface Quotation extends Base {
  code: string;
  revision: number;
  opportunityId?: string;
  customerId: string;
  quoteDate: string;
  validUntil: string;
  status: string;
  grossAmount: string | number;
  netAmount: string | number;
  taxAmount: string | number;
  grandTotal: string | number;
  totalDiscountPercent: string | number;
  requiredApprovalLevel: number;
  requiredApprover?: string | null;
  belowFloor: boolean;
  marginPercent?: number | null;
  customer?: Customer;
  ownerEmployee?: EmployeeRef;
  lines?: QuotationLine[];
  approvals?: ApprovalLog[];
}

export interface OrderLine {
  id: string;
  description: string;
  uomCode: string;
  qty: string | number;
  deliveredQty: string | number;
  unitPrice: string | number;
  netAmount: string | number;
}

export interface SalesOrder extends Base {
  code: string;
  customerId: string;
  quotationId?: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  status: string;
  holdNote?: string;
  deliveryStatus: string;
  grandTotal: string | number;
  depositAmount: string | number;
  customer?: Customer;
  ownerEmployee?: EmployeeRef;
  lines?: OrderLine[];
  credit?: {
    credit: { creditLimit: string } | null;
    exposure: number;
    available: number | null;
  };
}

export interface SlaInfo {
  state: "ok" | "warning" | "breached" | "paused" | "met" | "missed";
  usedPercent: number;
  remainingMinutes: number;
}

export interface TicketComment {
  id: string;
  kind: "reply" | "internal" | "auto" | "customer" | "system";
  body: string;
  createdDate: string;
  authorName?: string | null;
}

export interface Ticket {
  id: string;
  code: string;
  subject: string;
  description?: string | null;
  ticketType: string;
  channel: string;
  priority: string;
  status: string;
  waitingFor?: string | null;
  customerId: string;
  customer?: { id: string; code: string; name: string; phone?: string | null };
  contact?: { fullName: string; phone?: string | null } | null;
  assignee?: { id: string; fullName: string } | null;
  assigneeEmployeeId?: string | null;
  firstResponseDueAt: string;
  resolutionDueAt: string;
  firstRespondedAt?: string | null;
  resolvedAt?: string | null;
  resolution?: string | null;
  createdDate: string;
  sla?: { firstResponse: SlaInfo; resolution: SlaInfo };
  comments?: TicketComment[];
}

export interface TicketSummary {
  open: number;
  unassigned: number;
  waiting: number;
  breached: number;
}

export interface Consent {
  id: string;
  channel: string;
  purpose: string;
  status: "granted" | "revoked";
  grantedAt?: string | null;
  revokedAt?: string | null;
  source: string;
}

export interface DistributorOrder {
  id: string;
  code: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  outOfTerritory: boolean;
  overStock: boolean;
  note?: string | null;
  distributor?: { name: string };
  outlet?: { name: string; phone?: string | null };
  employee?: { fullName: string } | null;
  lines?: {
    id: string;
    productId: string;
    qty: number;
    unitPrice: number;
    amount: number;
    returnedQty: number;
    product?: { name: string };
  }[];
}
