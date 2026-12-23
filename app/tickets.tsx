import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { TicketCard } from "@/components/TicketCard";
import { Chips, Empty, Fab, Loading } from "@/components/ui";
import { useTicketList, type TicketWhere } from "@/hooks/tickets";
import { useAuth } from "@/store/auth";
import type { Ticket } from "@/types/crm";

type Mode = "mine" | "unassigned" | "breached" | "open";

export default function TicketsScreen() {
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [mode, setMode] = useState<Mode>(params.mode ?? (me ? "mine" : "open"));
  const where: TicketWhere =
    mode === "mine"
      ? { assigneeEmployeeId: me, openOnly: true }
      : mode === "unassigned"
        ? { unassigned: true, openOnly: true }
        : mode === "breached"
          ? { slaState: "breached", openOnly: true }
          : { openOnly: true };
  const q = useTicketList(where);
  const rows: Ticket[] = (q.data?.pages ?? []).flatMap((p) => p.data);

  return (
    <View style={{ flex: 1 }}>
      <Chips
        items={[
          ...(me ? [{ label: "Của tôi", value: "mine" as const }] : []),
          { label: "Chưa giao", value: "unassigned" as const },
          { label: "Quá hạn", value: "breached" as const },
          { label: "Tất cả đang mở", value: "open" as const },
        ]}
        value={mode}
        onChange={(v) => setMode((v || "open") as Mode)}
      />
      {q.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 96 }}
          refreshControl={
            <RefreshControl
              refreshing={q.isRefetching}
              onRefresh={() => q.refetch()}
            />
          }
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          ListEmptyComponent={
            <Empty text="Không có phiếu nào" icon="headset-outline" />
          }
          renderItem={({ item }) => <TicketCard t={item} />}
        />
      )}
      <Fab onPress={() => router.push("/ticket/new")} />
    </View>
  );
}
