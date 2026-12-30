import { useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { withOfflineCopy } from "@/services/offlineCache";
import { ymd } from "@/utils/format";
import { EP } from "@/services/endpoints";
import type { Msg, Page } from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

// ---------- Hoạt động (QT-43) ----------
export interface Activity {
  id: string;
  activityType: string;
  subject: string;
  description?: string;
  dueAt?: string;
  status: string;
  result?: string;
  completedAt?: string;
  opportunityId?: string;
  customerId?: string;
  customer?: { id: string; name: string };
  source: string;
}
export const useActivities = (due: string, ownerEmployeeId?: string) =>
  useQuery({
    queryKey: [EP.ACTIVITY.PAGINATION, due, ownerEmployeeId],
    queryFn: () =>
      http.post<Page<Activity>>(EP.ACTIVITY.PAGINATION, {
        skip: 0,
        take: 50,
        where: {
          due: due === "done" ? undefined : due,
          status: due === "done" ? "done" : undefined,
          ownerEmployeeId,
        },
      }),
  });
export const useMyActivitySummary = () =>
  useQuery({
    queryKey: [EP.ACTIVITY.MINE],
    queryFn: () =>
      http.get<{ overdue: number; today: number }>(EP.ACTIVITY.MINE),
  });

export interface NextActivity {
  activityType: string;
  subject: string;
  dueAt: string;
}
export const useCompleteActivity = () =>
  useApiMutation(
    ({
      id,
      result,
      nextActivity,
    }: {
      id: string;
      result: string;
      nextActivity?: NextActivity;
    }) => http.put<Msg>(EP.ACTIVITY.COMPLETE(id), { result, nextActivity }),
    { invalidate: [[EP.ACTIVITY.PAGINATION], [EP.ACTIVITY.MINE]] },
  );
export const useCreateActivity = () =>
  useApiMutation(
    (body: Record<string, unknown>) => http.post<Msg>(EP.ACTIVITY.ROOT, body),
    {
      invalidate: [[EP.ACTIVITY.PAGINATION], [EP.ACTIVITY.MINE]],
    },
  );

// ---------- Tuyến trong ngày (NV-08) ----------
export interface Visit {
  id: string;
  customerId: string;
  checkInAt: string;
  checkOutAt?: string;
  distanceMeters?: number;
  abnormal: boolean;
}
export interface Stop {
  routeId: string;
  routeName: string;
  sequence: number;
  customerId: string;
  customerCode: string;
  customerName: string;
  address?: string;
  phone?: string;
  openFrom?: string | null;
  openTo?: string | null;
  latitude?: number;
  longitude?: number;
  radiusMeters: number;
  visit: Visit | null;
}
export interface MyDay {
  date: string;
  stops: Stop[];
  extraVisits: (Visit & { customer?: { name: string } })[];
  openVisit: Visit | null;
  /** Giờ làm hôm nay; null là ngày nghỉ, không có là công ty chưa khai lịch làm việc. */
  locationHours?: { start: string; end: string } | null;
  planned: number;
  visited: number;
}
export const useMyDay = () =>
  useQuery({
    queryKey: [EP.ROUTE.MY_DAY],
    queryFn: () =>
      withOfflineCopy(`my-day.${ymd(new Date())}`, () =>
        http.get<{ data: MyDay }>(EP.ROUTE.MY_DAY).then((r) => r.data),
      ),
  });

// ---------- Công nợ, điểm, RFM của khách ----------
export interface InvoiceRow {
  id: string;
  code: string;
  invoiceNo?: string;
  dueDate?: string;
  total: number;
  outstanding: number;
  status: string;
  daysOverdue: number;
}
export const useOpenInvoices = (customerId?: string) =>
  useQuery({
    queryKey: [EP.INVOICE.PAGINATION, "open", customerId],
    queryFn: () =>
      http.post<Page<InvoiceRow>>(EP.INVOICE.PAGINATION, {
        skip: 0,
        take: 50,
        where: { customerId, openOnly: true, kind: "invoice" },
      }),
    enabled: Boolean(customerId),
  });
export const useCollectionNotes = (customerId?: string) =>
  useQuery({
    queryKey: [EP.INVOICE.CUSTOMER_NOTES(customerId ?? "")],
    queryFn: () =>
      http
        .get<{
          data: {
            id: string;
            noteType: string;
            note: string;
            promiseDate?: string;
            promiseAmount?: number;
            authorName?: string;
            createdDate: string;
          }[];
        }>(EP.INVOICE.CUSTOMER_NOTES(customerId!))
        .then((r) => r.data),
    enabled: Boolean(customerId),
  });
export const useAddCollectionNote = (customerId: string) =>
  useApiMutation(
    (body: Record<string, unknown>) =>
      http.post<Msg>(EP.INVOICE.NOTES, { customerId, ...body }),
    {
      invalidate: [[EP.INVOICE.CUSTOMER_NOTES(customerId)]],
    },
  );
export const useLoyalty = (customerId?: string) =>
  useQuery({
    queryKey: [EP.LOYALTY_BALANCE(customerId ?? "")],
    queryFn: () =>
      http.get<{ points: number; value: number; expiringWithinMonth: number }>(
        EP.LOYALTY_BALANCE(customerId!),
      ),
    enabled: Boolean(customerId),
    retry: false,
  });
export const useRfm = (customerId?: string) =>
  useQuery({
    queryKey: [EP.RFM_CUSTOMER(customerId ?? "")],
    queryFn: () =>
      http
        .get<{
          data: {
            segment: string;
            recencyDays: number;
            frequency: number;
            monetary: number;
            overdueRhythm: boolean;
          }[];
        }>(EP.RFM_CUSTOMER(customerId!))
        .then((r) => r.data[0] ?? null),
    enabled: Boolean(customerId),
    retry: false,
  });

// ---------- Chỉ tiêu, hoa hồng của tôi ----------
export interface TargetRow {
  id: string;
  level: string;
  name: string;
  employeeId?: string;
  target: number;
  actual: number;
  achievedPercent: number;
  timePercent: number;
  onTrack: boolean;
}
export const useTargets = (period: string, metric: string) =>
  useQuery({
    queryKey: [EP.TARGET_PROGRESS(period, metric)],
    queryFn: () =>
      http
        .get<{ data: { rows: TargetRow[] } }>(
          EP.TARGET_PROGRESS(period, metric),
        )
        .then((r) => r.data.rows),
    retry: false,
  });
export interface CommissionLine {
  id?: string;
  orderCode: string;
  employeeId: string;
  allocatedDate: string;
  baseAmount: number;
  sharePercent: string;
  amount: number;
  status?: string;
}
export const useCommission = (period: string) =>
  useQuery({
    queryKey: [EP.COMMISSION.PERIOD(period)],
    queryFn: () =>
      http
        .get<{
          data: {
            status: string;
            preview: boolean;
            lines: CommissionLine[];
            total: number;
          };
        }>(EP.COMMISSION.PERIOD(period))
        .then((r) => r.data),
    retry: false,
  });
export const useCommissionAction = (period: string) =>
  useApiMutation(
    ({ dispute }: { dispute?: string }) =>
      dispute
        ? http.put<Msg>(EP.COMMISSION.DISPUTE(period), { note: dispute })
        : http.put<Msg>(EP.COMMISSION.CONFIRM, { period }),
    { invalidate: [[EP.COMMISSION.PERIOD(period)]] },
  );
