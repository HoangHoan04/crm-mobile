import { useQuery } from "@tanstack/react-query";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import type { Option, StageOption } from "@/types/crm";

const stale = 5 * 60 * 1000;

export const useLeadSources = () =>
  useQuery({
    queryKey: [EP.LEAD_SOURCE_OPTIONS],
    queryFn: () => http.get<Option[]>(EP.LEAD_SOURCE_OPTIONS),
    staleTime: stale,
  });

export const useStages = () =>
  useQuery({
    queryKey: [EP.STAGE_OPTIONS],
    queryFn: () => http.get<StageOption[]>(EP.STAGE_OPTIONS),
    staleTime: stale,
    select: (rows) => [...rows].sort((a, b) => a.stageOrder - b.stageOrder),
  });

export const useReasons = (appliesTo: "lead_disqualify" | "opportunity_lost") =>
  useQuery({
    queryKey: [EP.REASON_OPTIONS(appliesTo)],
    queryFn: () => http.get<Option[]>(EP.REASON_OPTIONS(appliesTo)),
    staleTime: stale,
  });

export const useCustomerOptions = (keyword: string) =>
  useQuery({
    queryKey: [EP.CUSTOMER.OPTIONS, keyword],
    queryFn: () =>
      http.get<Option[]>(
        `${EP.CUSTOMER.OPTIONS}${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ""}`,
      ),
  });
