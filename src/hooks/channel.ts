import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import type { Consent, DistributorOrder, Msg, Option, Page } from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

// ---------- Đồng ý (CRM-07) ----------
export const useConsents = (type: string, id?: string) =>
  useQuery({
    queryKey: [EP.CONSENT.SUBJECT(type, id ?? "")],
    queryFn: () =>
      http
        .get<{ data: Consent[] }>(EP.CONSENT.SUBJECT(type, id!))
        .then((r) => r.data),
    enabled: Boolean(id),
  });

export interface GrantBody {
  subjectType: string;
  subjectId: string;
  channel: string;
  purpose: "marketing";
  source: string;
  consentText: string;
  evidence?: string;
}
export const useConsentAction = (type: string, id: string) =>
  useApiMutation(
    ({ mode, body }: { mode: "grant" | "revoke"; body: Partial<GrantBody> }) =>
      http.post<Msg>(mode === "grant" ? EP.CONSENT.GRANT : EP.CONSENT.REVOKE, {
        subjectType: type,
        subjectId: id,
        purpose: "marketing",
        ...body,
      }),
    { invalidate: [[EP.CONSENT.SUBJECT(type, id)]] },
  );

// ---------- Đơn điểm bán (CRM-08) ----------
export const useDistributorOptions = () =>
  useQuery({
    queryKey: [EP.DIST_ORDER.DISTRIBUTORS],
    queryFn: () => http.get<Option[]>(EP.DIST_ORDER.DISTRIBUTORS),
    staleTime: 5 * 60_000,
  });

export const useOutletOptions = (distributorId?: string) =>
  useQuery({
    queryKey: [EP.DIST_ORDER.OUTLETS(distributorId ?? "")],
    queryFn: () => http.get<Option[]>(EP.DIST_ORDER.OUTLETS(distributorId!)),
    enabled: Boolean(distributorId),
  });

export const useDistOrderList = (where: {
  employeeId?: string;
  status?: string;
}) =>
  useInfiniteQuery({
    queryKey: [EP.DIST_ORDER.PAGINATION, where],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      http.post<Page<DistributorOrder>>(EP.DIST_ORDER.PAGINATION, {
        skip: pageParam,
        take: 20,
        where,
      }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.data.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

export const useDistOrder = (id?: string) =>
  useQuery({
    queryKey: [EP.DIST_ORDER.ROOT, id],
    queryFn: () =>
      http
        .get<{ data: DistributorOrder }>(EP.DIST_ORDER.DETAIL(id!))
        .then((r) => r.data),
    enabled: Boolean(id),
  });

const inv = [[EP.DIST_ORDER.PAGINATION], [EP.DIST_ORDER.ROOT]];

export const useCreateDistOrder = (onDone: (id: string) => void) =>
  useApiMutation(
    (body: {
      distributorId: string;
      outletId: string;
      note?: string;
      lines: { productId: string; qty: number; unitPrice: number }[];
    }) =>
      http.post<Msg<{ id: string; outOfTerritory: boolean }>>(
        EP.DIST_ORDER.ROOT,
        body,
      ),
    { invalidate: inv, onSuccess: (r) => r.data?.id && onDone(r.data.id) },
  );

export const useDistOrderAction = () =>
  useApiMutation(
    ({
      id,
      action,
    }: {
      id: string;
      action: "confirm" | "cancel" | "deliver";
    }) => http.put<Msg<any>>(EP.DIST_ORDER.ACTION(id, action), {}),
    { invalidate: inv },
  );
