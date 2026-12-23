import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import type { Msg, Page, Ticket, TicketSummary } from "@/types/crm";
import { useApiMutation } from "./useApiMutation";

export interface TicketWhere {
  assigneeEmployeeId?: string;
  customerId?: string;
  openOnly?: boolean;
  unassigned?: boolean;
  slaState?: "warning" | "breached";
}

export const useTicketList = (where: TicketWhere) =>
  useInfiniteQuery({
    queryKey: [EP.TICKET.PAGINATION, where],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      http.post<Page<Ticket>>(EP.TICKET.PAGINATION, {
        skip: pageParam,
        take: 20,
        where,
      }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.data.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

export const useMyTicketSummary = () =>
  useQuery({
    queryKey: [EP.TICKET.MY_SUMMARY],
    queryFn: () => http.get<TicketSummary>(EP.TICKET.MY_SUMMARY),
  });

export const useTicket = (id?: string) =>
  useQuery({
    queryKey: [EP.TICKET.ROOT, id],
    queryFn: () =>
      http.get<Msg<Ticket>>(EP.TICKET.DETAIL(id!)).then((r) => r.data!),
    enabled: Boolean(id),
  });

const inv = [[EP.TICKET.PAGINATION], [EP.TICKET.ROOT], [EP.TICKET.MY_SUMMARY]];

export interface NewTicket {
  customerId: string;
  ticketType: string;
  channel: string;
  priority: string;
  subject: string;
  description?: string;
  assigneeEmployeeId?: string;
}

export const useCreateTicket = (onDone: (id: string) => void) =>
  useApiMutation(
    (body: NewTicket) => http.post<Msg<{ id: string }>>(EP.TICKET.ROOT, body),
    {
      invalidate: inv,
      onSuccess: (r) => r.data?.id && onDone(r.data.id),
    },
  );

/** Các thao tác trên phiếu; "comments" là POST, còn lại là PUT. */
export const useTicketAction = () =>
  useApiMutation(
    ({ id, action, body }: { id: string; action: string; body?: unknown }) =>
      action === "comments"
        ? http.post<Msg<any>>(EP.TICKET.COMMENTS(id), body ?? {})
        : http.put<Msg<any>>(EP.TICKET.ACTION(id, action), body ?? {}),
    { invalidate: inv },
  );
