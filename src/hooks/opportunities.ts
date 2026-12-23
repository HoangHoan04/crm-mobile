import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import type { ForecastBucket, Msg, Opportunity, Page } from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

export interface OpportunityFilter {
  keyword?: string;
  status?: string;
  salesStageId?: string;
  ownerEmployeeId?: string;
  customerId?: string;
  closeFrom?: string;
  closeTo?: string;
}

export const useOpportunityList = (where: OpportunityFilter) =>
  useInfiniteQuery({
    queryKey: [EP.OPPORTUNITY.PAGINATION, where],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      http.post<Page<Opportunity>>(EP.OPPORTUNITY.PAGINATION, {
        skip: pageParam,
        take: 20,
        where,
      }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.data.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

export const useOpportunities = (where: OpportunityFilter, take = 100) =>
  useQuery({
    queryKey: [EP.OPPORTUNITY.PAGINATION, "all", where, take],
    queryFn: () =>
      http.post<Page<Opportunity>>(EP.OPPORTUNITY.PAGINATION, {
        skip: 0,
        take,
        where,
      }),
  });

export const useOpportunity = (id?: string) =>
  useQuery({
    queryKey: [EP.OPPORTUNITY.ROOT, id],
    queryFn: () =>
      http
        .get<Msg<Opportunity>>(EP.OPPORTUNITY.DETAIL(id!))
        .then((r) => r.data!),
    enabled: Boolean(id),
  });

export const useForecast = (
  from: string,
  to: string,
  ownerEmployeeId?: string | null,
) =>
  useQuery({
    queryKey: [EP.OPPORTUNITY.FORECAST, from, to, ownerEmployeeId],
    queryFn: () =>
      http.post<{ months: ForecastBucket[]; total: ForecastBucket }>(
        EP.OPPORTUNITY.FORECAST,
        {
          from,
          to,
          ownerEmployeeId: ownerEmployeeId || undefined,
        },
      ),
  });

const inv = [
  [EP.OPPORTUNITY.PAGINATION],
  [EP.OPPORTUNITY.ROOT],
  [EP.OPPORTUNITY.FORECAST],
];

export const useOpportunityActions = () => ({
  stage: useApiMutation(
    ({
      id,
      salesStageId,
      note,
    }: {
      id: string;
      salesStageId: string;
      note?: string;
    }) => http.put<Msg>(EP.OPPORTUNITY.STAGE(id), { salesStageId, note }),
    { invalidate: inv },
  ),
  closeDate: useApiMutation(
    ({
      id,
      expectedCloseDate,
      reason,
    }: {
      id: string;
      expectedCloseDate: string;
      reason: string;
    }) =>
      http.put<Msg>(EP.OPPORTUNITY.CLOSE_DATE(id), {
        expectedCloseDate,
        reason,
      }),
    { invalidate: inv },
  ),
  won: useApiMutation(
    ({ id, amount }: { id: string; amount?: number }) =>
      http.put<Msg>(EP.OPPORTUNITY.WON(id), { amount }),
    { invalidate: inv },
  ),
  lost: useApiMutation(
    ({
      id,
      reasonId,
      competitor,
    }: {
      id: string;
      reasonId: string;
      competitor?: string;
    }) => http.put<Msg>(EP.OPPORTUNITY.LOST(id), { reasonId, competitor }),
    { invalidate: inv },
  ),
});
