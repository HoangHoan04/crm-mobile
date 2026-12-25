import { router } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import {
  Card,
  Chips,
  Empty,
  EnumBadge,
  Fab,
  Loading,
  Text,
} from "@/components/ui";
import {
  DELIVERY_STATUS,
  DIST_ORDER_STATUS,
  ORDER_STATUS,
  QUOTATION_STATUS,
} from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useDistOrderList } from "@/hooks/channel";
import { useOrderList, useQuotationList } from "@/hooks/sales";
import { PendingJobs } from "@/components/PendingJobs";
import { useAuth } from "@/store/auth";
import { dmy, money } from "@/utils/format";

type Mode = "quotes" | "approve" | "orders" | "dist";

export default function SalesScreen() {
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [mode, setMode] = useState<Mode>("quotes");
  const [status, setStatus] = useState("");
  const quotes = useQuotationList(
    mode === "approve"
      ? { awaitingMyApproval: true }
      : { ownerEmployeeId: me, status: status || undefined },
  );
  const orders = useOrderList({
    ownerEmployeeId: me,
    status: status || undefined,
  });
  const dist = useDistOrderList({
    employeeId: me,
    status: status || undefined,
  });
  const q = mode === "orders" ? orders : mode === "dist" ? dist : quotes;
  const pages: { data: any[] }[] =
    (mode === "orders"
      ? orders.data?.pages
      : mode === "dist"
        ? dist.data?.pages
        : quotes.data?.pages) ?? [];
  const rows = pages.flatMap((p) => p.data);

  const statusItems =
    mode === "dist"
      ? [
          { label: "Tất cả", value: "" },
          ...["draft", "confirmed", "delivered"].map((c) => ({
            label: DIST_ORDER_STATUS[c].name,
            value: c,
          })),
        ]
      : mode === "orders"
        ? [
            { label: "Tất cả", value: "" },
            ...[
              "draft",
              "on_hold",
              "confirmed",
              "in_progress",
              "completed",
            ].map((c) => ({ label: ORDER_STATUS[c].name, value: c })),
          ]
        : [
            { label: "Tất cả", value: "" },
            ...["draft", "pending", "approved", "sent", "accepted"].map(
              (c) => ({ label: QUOTATION_STATUS[c].name, value: c }),
            ),
          ];

  return (
    <View style={{ flex: 1 }}>
      <Chips
        items={[
          { label: "Báo giá của tôi", value: "quotes" as const },
          { label: "Chờ tôi duyệt", value: "approve" as const },
          { label: "Đơn hàng", value: "orders" as const },
          { label: "Đơn điểm bán", value: "dist" as const },
        ]}
        value={mode}
        onChange={(v) => {
          setMode((v || "quotes") as Mode);
          setStatus("");
        }}
      />
      {mode !== "approve" && (
        <Chips items={statusItems} value={status} onChange={setStatus} />
      )}
      {q.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          refreshControl={
            <RefreshControl
              refreshing={q.isRefetching}
              onRefresh={() => q.refetch()}
            />
          }
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          ListHeaderComponent={
            mode === "dist" ? <PendingJobs kinds={["dist-order"]} /> : null
          }
          ListEmptyComponent={
            <Empty
              text={
                mode === "approve"
                  ? "Không có báo giá chờ bạn duyệt"
                  : mode === "dist"
                    ? "Chưa lấy đơn điểm bán nào"
                    : "Chưa có dữ liệu"
              }
              icon="document-text-outline"
            />
          }
          renderItem={({ item: r }) =>
            mode === "dist" ? (
              <Card
                onPress={() => router.push(`/dist-order/${r.id}`)}
                style={{ gap: 4 }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={{ fontWeight: "700", flex: 1 }}>
                    {r.outlet?.name}
                  </Text>
                  <EnumBadge items={DIST_ORDER_STATUS} code={r.status} />
                </View>
                <Text variant="muted" numberOfLines={1}>
                  {r.code} · {r.distributor?.name}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontWeight: "600" }}>
                    {money(r.totalAmount)}
                  </Text>
                  <Text variant="small">{dmy(r.orderDate)}</Text>
                </View>
                {(r.outOfTerritory || r.overStock) && (
                  <Text variant="small" style={{ color: colors.warning }}>
                    {[
                      r.outOfTerritory && "Ngoài địa bàn",
                      r.overStock && "Vượt tồn NPP",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                )}
              </Card>
            ) : (
              <Card
                onPress={() =>
                  router.push(
                    mode === "orders" ? `/order/${r.id}` : `/quotation/${r.id}`,
                  )
                }
                style={{ gap: 4 }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={{ fontWeight: "700", flex: 1 }}>
                    {r.code}
                    {r.revision > 1 ? ` (lần ${r.revision})` : ""}
                  </Text>
                  <EnumBadge
                    items={mode === "orders" ? ORDER_STATUS : QUOTATION_STATUS}
                    code={r.status}
                  />
                </View>
                <Text variant="muted" numberOfLines={1}>
                  {r.customer?.name}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontWeight: "600" }}>
                    {money(r.grandTotal)}
                  </Text>
                  {mode === "orders" ? (
                    <EnumBadge
                      items={DELIVERY_STATUS}
                      code={r.deliveryStatus}
                    />
                  ) : (
                    <Text variant="small">
                      Hiệu lực đến {dmy(r.validUntil)}
                    </Text>
                  )}
                </View>
                {mode === "approve" && (
                  <Text variant="small">
                    Người bán: {r.ownerEmployee?.fullName} · CK{" "}
                    {Number(r.totalDiscountPercent)}%
                  </Text>
                )}
              </Card>
            )
          }
        />
      )}
      {mode === "dist" && (
        <Fab onPress={() => router.push("/dist-order/new")} />
      )}
    </View>
  );
}
