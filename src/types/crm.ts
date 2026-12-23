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
}
