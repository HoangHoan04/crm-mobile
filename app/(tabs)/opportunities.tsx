import { router } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import {
  Badge,
  Card,
  Chips,
  Empty,
  EnumBadge,
  Loading,
  Text,
} from "@/components/ui";
import { OPPORTUNITY_STATUS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useStages } from "@/hooks/options";
import { useOpportunityList } from "@/hooks/opportunities";
import { useAuth } from "@/store/auth";
import { dmy, money, shortMoney } from "@/utils/format";

export default function OpportunitiesScreen() {
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [stage, setStage] = useState<string>("");
  const [status, setStatus] = useState<"open" | "won" | "lost">("open");
  const stages = useStages();
  const q = useOpportunityList({
    ownerEmployeeId: me,
    status,
    salesStageId: stage || undefined,
  });
  const rows = q.data?.pages.flatMap((p) => p.data) ?? [];
  const total = rows.reduce((s, o) => s + Number(o.amount), 0);
  const weighted = rows.reduce((s, o) => s + Number(o.weightedAmount ?? 0), 0);

  return (
    <View style={{ flex: 1 }}>
      <Chips
        items={[
          { label: "Đang mở", value: "open" as const },
          { label: "Thắng", value: "won" as const },
          { label: "Thua", value: "lost" as const },
        ]}
        value={status}
        onChange={(v) => {
          setStatus((v || "open") as "open");
          setStage("");
        }}
      />
      {status === "open" && (
        <Chips
          items={[
            { label: "Mọi giai đoạn", value: "" },
            ...(stages.data ?? [])
              .filter((s) => s.stageType === "open")
              .map((s) => ({
                label: `${s.name} ${Number(s.probability)}%`,
                value: s.value,
              })),
          ]}
          value={stage}
          onChange={setStage}
        />
      )}
      <View style={{ paddingHorizontal: 16, flexDirection: "row", gap: 16 }}>
        <Text variant="small">{q.data?.pages[0]?.total ?? 0} cơ hội</Text>
        <Text variant="small">Tổng {shortMoney(total)}</Text>
        {status === "open" && (
          <Text variant="small">Gia quyền {shortMoney(weighted)}</Text>
        )}
      </View>
      {q.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          refreshControl={
            <RefreshControl
              refreshing={q.isRefetching}
              onRefresh={() => q.refetch()}
            />
          }
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          ListEmptyComponent={<Empty text="Không có cơ hội" />}
          renderItem={({ item: o }) => (
            <Card
              onPress={() => router.push(`/opportunity/${o.id}`)}
              style={{ gap: 6 }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text style={{ fontWeight: "700", flex: 1 }} numberOfLines={1}>
                  {o.name}
                </Text>
                {status === "open" ? (
                  <Badge text={o.salesStage?.name ?? ""} tone="info" />
                ) : (
                  <EnumBadge items={OPPORTUNITY_STATUS} code={o.status} />
                )}
              </View>
              <Text variant="muted" numberOfLines={1}>
                {o.customer?.name}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontWeight: "600" }}>{money(o.amount)}</Text>
                <Text
                  variant="small"
                  style={{
                    color:
                      o.closeDateChangeCount > 1
                        ? colors.warning
                        : colors.muted,
                  }}
                >
                  Chốt {dmy(o.expectedCloseDate)}
                  {o.closeDateChangeCount > 0
                    ? ` (lùi ${o.closeDateChangeCount})`
                    : ""}
                </Text>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}
