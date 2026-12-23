import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import type { Customer, Msg, Page } from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

export const useCustomerList = (where: {
  name?: string;
  ownerEmployeeId?: string;
}) =>
  useInfiniteQuery({
    queryKey: [EP.CUSTOMER.PAGINATION, where],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      http.post<Page<Customer>>(EP.CUSTOMER.PAGINATION, {
        skip: pageParam,
        take: 20,
        where,
      }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.data.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

export const useCustomer = (id?: string) =>
  useQuery({
    queryKey: [EP.CUSTOMER.DETAIL(id ?? "")],
    queryFn: () =>
      http.get<Msg<Customer>>(EP.CUSTOMER.DETAIL(id!)).then((r) => r.data!),
    enabled: Boolean(id),
  });

export const useAddContact = (customerId: string) =>
  useApiMutation(
    (body: {
      fullName: string;
      phone?: string;
      email?: string;
      jobTitle?: string;
    }) => http.post<Msg>(EP.CUSTOMER.ADD_CONTACT(customerId), body),
    {
      invalidate: [[EP.CUSTOMER.DETAIL(customerId)]],
    },
  );
