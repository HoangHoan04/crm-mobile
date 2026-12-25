import {
  queryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { http } from "@/services/api";
import { withOfflineCopy } from "@/services/offlineCache";
import { EP } from "@/services/endpoints";
import type {
  DocLineInput,
  Msg,
  Option,
  Page,
  ProductOption,
  Quotation,
  QuotationPreview,
  SalesOrder,
} from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

export const productQuery = queryOptions({
  queryKey: [EP.PRODUCT_OPTIONS],
  queryFn: () =>
    withOfflineCopy("products", () =>
      http.get<ProductOption[]>(EP.PRODUCT_OPTIONS),
    ),
  staleTime: 5 * 60_000,
});
export const useProducts = () => useQuery(productQuery);

export const usePaymentTerms = () =>
  useQuery({
    queryKey: [EP.PAYMENT_TERM_OPTIONS],
    queryFn: () => http.get<Option[]>(EP.PAYMENT_TERM_OPTIONS),
    staleTime: 5 * 60_000,
  });

export interface QuotationBody {
  opportunityId?: string;
  customerId?: string;
  validUntil: string;
  orderDiscountPercent?: number;
  lines: DocLineInput[];
}

export const usePreview = (body: QuotationBody | null) =>
  useQuery({
    queryKey: [EP.QUOTATION.PREVIEW, body],
    queryFn: () => http.post<QuotationPreview>(EP.QUOTATION.PREVIEW, body),
    enabled: Boolean(
      body &&
      body.lines.length &&
      body.lines.every((l) => l.productId && l.qty > 0),
    ),
    retry: false,
  });

const listOpts = <T>(url: string, where: object) => ({
  queryKey: [url, where],
  initialPageParam: 0,
  queryFn: ({ pageParam }: { pageParam: number }) =>
    http.post<Page<T>>(url, { skip: pageParam, take: 20, where }),
  getNextPageParam: (last: Page<T>, pages: Page<T>[]) => {
    const loaded = pages.reduce((n, p) => n + p.data.length, 0);
    return loaded < last.total ? loaded : undefined;
  },
});

export const useQuotationList = (where: {
  status?: string;
  ownerEmployeeId?: string;
  opportunityId?: string;
  awaitingMyApproval?: boolean;
}) => useInfiniteQuery(listOpts<Quotation>(EP.QUOTATION.PAGINATION, where));

export const useOrderList = (where: {
  status?: string;
  ownerEmployeeId?: string;
}) => useInfiniteQuery(listOpts<SalesOrder>(EP.ORDER.PAGINATION, where));

export const useAwaitingApprovalCount = () =>
  useQuery({
    queryKey: [EP.QUOTATION.PAGINATION, "awaiting"],
    queryFn: () =>
      http.post<Page<Quotation>>(EP.QUOTATION.PAGINATION, {
        skip: 0,
        take: 1,
        where: { awaitingMyApproval: true },
      }),
  });

export const useQuotation = (id?: string) =>
  useQuery({
    queryKey: [EP.QUOTATION.ROOT, id],
    queryFn: () =>
      http.get<Msg<Quotation>>(EP.QUOTATION.DETAIL(id!)).then((r) => r.data!),
    enabled: Boolean(id),
  });

export const useOrder = (id?: string) =>
  useQuery({
    queryKey: [EP.ORDER.DETAIL(id ?? "")],
    queryFn: () =>
      http.get<Msg<SalesOrder>>(EP.ORDER.DETAIL(id!)).then((r) => r.data!),
    enabled: Boolean(id),
  });

const inv = [
  [EP.QUOTATION.PAGINATION],
  [EP.QUOTATION.ROOT],
  [EP.ORDER.PAGINATION],
  [EP.OPPORTUNITY.PAGINATION],
  [EP.OPPORTUNITY.ROOT],
];

export const useCreateQuotation = (onDone: (id: string) => void) =>
  useApiMutation(
    (body: QuotationBody) =>
      http.post<Msg<{ id: string }>>(EP.QUOTATION.ROOT, body),
    {
      invalidate: inv,
      onSuccess: (r) => r.data?.id && onDone(r.data.id),
    },
  );

export const useQuotationAction = () =>
  useApiMutation(
    ({
      id,
      action,
      body,
      post,
    }: {
      id: string;
      action: string;
      body?: unknown;
      post?: boolean;
    }) =>
      post
        ? http.post<Msg<any>>(EP.QUOTATION.ACTION(id, action), body ?? {})
        : http.put<Msg<any>>(EP.QUOTATION.ACTION(id, action), body ?? {}),
    { invalidate: inv },
  );

export const useOrderAction = () =>
  useApiMutation(
    ({ id, action, body }: { id: string; action: string; body?: unknown }) =>
      http.put<Msg<any>>(EP.ORDER.ACTION(id, action), body ?? {}),
    {
      invalidate: [...inv, [EP.ORDER.DETAIL("")]],
    },
  );
