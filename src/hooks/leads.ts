import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import type { DuplicateMatch, Lead, Msg, Page } from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

const PAGE = 20;

export interface LeadFilter {
  keyword?: string;
  status?: string;
  ownerEmployeeId?: string;
  overdueFirstContact?: boolean;
}

export const useLeadList = (where: LeadFilter) =>
  useInfiniteQuery({
    queryKey: [EP.LEAD.PAGINATION, where],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      http.post<Page<Lead>>(EP.LEAD.PAGINATION, {
        skip: pageParam,
        take: PAGE,
        where,
      }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.data.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

export const useLeadCount = (where: LeadFilter) =>
  useQuery({
    queryKey: [EP.LEAD.PAGINATION, "count", where],
    queryFn: () =>
      http.post<Page<Lead>>(EP.LEAD.PAGINATION, { skip: 0, take: 5, where }),
  });

export const useLead = (id?: string) =>
  useQuery({
    queryKey: [EP.LEAD.ROOT, id],
    queryFn: () =>
      http.get<Msg<Lead>>(EP.LEAD.DETAIL(id!)).then((r) => r.data!),
    enabled: Boolean(id),
  });

/** Quản trị đã bật đọc danh thiếp chưa. */
export const useCardEnabled = () =>
  useQuery({
    queryKey: [EP.AI.STATUS],
    queryFn: () =>
      http
        .get<Msg<{ card: boolean }>>(EP.AI.STATUS)
        .then((r) => Boolean(r.data?.card)),
    staleTime: 10 * 60_000,
    retry: false,
  }).data === true;

export const useCheckDuplicate = (phone?: string, email?: string) => {
  const enabled = Boolean(
    (phone && phone.replace(/\D/g, "").length >= 9) ||
    (email && email.includes("@")),
  );
  return useQuery({
    queryKey: [EP.CUSTOMER.CHECK_DUPLICATE, phone, email],
    queryFn: () =>
      http.post<DuplicateMatch[]>(EP.CUSTOMER.CHECK_DUPLICATE, {
        phone,
        email,
      }),
    enabled,
  });
};

const inv = [[EP.LEAD.PAGINATION], [EP.LEAD.ROOT]];

export const useCreateLead = (onDone: (id: string) => void) =>
  useApiMutation(
    (body: Record<string, unknown>) =>
      http.post<Msg<{ id: string }>>(EP.LEAD.ROOT, body),
    {
      invalidate: inv,
      onSuccess: (r) => r.data?.id && onDone(r.data.id),
    },
  );

export const useLeadActions = () => ({
  contacted: useApiMutation(
    (id: string) => http.put<Msg>(EP.LEAD.CONTACTED(id)),
    { invalidate: inv },
  ),
  qualify: useApiMutation((id: string) => http.put<Msg>(EP.LEAD.QUALIFY(id)), {
    invalidate: inv,
  }),
  nurture: useApiMutation(
    ({ id, nurtureUntil }: { id: string; nurtureUntil: string }) =>
      http.put<Msg>(EP.LEAD.NURTURE(id), { nurtureUntil }),
    { invalidate: inv },
  ),
  disqualify: useApiMutation(
    ({ id, reasonId }: { id: string; reasonId: string }) =>
      http.put<Msg>(EP.LEAD.DISQUALIFY(id), { reasonId }),
    { invalidate: inv },
  ),
  convert: useApiMutation(
    ({
      id,
      ...body
    }: {
      id: string;
      existingCustomerId?: string;
      opportunity?: {
        expectedCloseDate: string;
        amount?: number;
        salesStageId?: string;
      };
    }) =>
      http.post<Msg<{ customerId: string; opportunityId: string | null }>>(
        EP.LEAD.CONVERT(id),
        body,
      ),
    {
      invalidate: [
        ...inv,
        [EP.OPPORTUNITY.PAGINATION],
        [EP.CUSTOMER.PAGINATION],
      ],
    },
  ),
});
