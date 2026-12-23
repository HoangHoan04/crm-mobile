import { Stack, useLocalSearchParams } from "expo-router";
import { RefreshControl, ScrollView, View } from "react-native";
import {
  Button,
  Card,
  EnumBadge,
  InfoRow,
  Loading,
  SectionTitle,
  Text,
} from "@/components/ui";
import { DELIVERY_STATUS, ORDER_STATUS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useOrder, useOrderAction } from "@/hooks/sales";
import { dmy, money } from "@/utils/format";

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: o, isLoading, refetch, isRefetching } = useOrder(id);
  const act = useOrderAction();
  if (isLoading || !o) return <Loading />;
  const c = o.credit;

  return (
    <>
      <Stack.Screen options={{ title: o.code }} />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        <Card style={{ gap: 6 }}>
          <Text variant="h2">{o.customer?.name}</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <EnumBadge items={ORDER_STATUS} code={o.status} />
            <EnumBadge items={DELIVERY_STATUS} code={o.deliveryStatus} />
          </View>
          <InfoRow label="Tổng thanh toán" value={money(o.grandTotal)} />
          <InfoRow label="Đặt cọc" value={money(o.depositAmount)} />
          <InfoRow label="Ngày đặt" value={dmy(o.orderDate)} />
          <InfoRow label="Giao dự kiến" value={dmy(o.expectedDeliveryDate)} />
        </Card>

        {o.status === "on_hold" && (
          <Card style={{ backgroundColor: colors.warningSoft }}>
            <Text style={{ fontWeight: "700", color: colors.warning }}>
              Đơn đang tạm giữ
            </Text>
            <Text>{o.holdNote} Liên hệ kế toán công nợ để mở.</Text>
          </Card>
        )}

        {o.status === "draft" && (
          <Button
            title="Xác nhận đơn"
            onPress={() =>
              void act.run({ id: o.id, action: "confirm" }).catch(() => {})
            }
            loading={act.isPending}
          />
        )}

        {c?.credit && (
          <Card>
            <InfoRow label="Hạn mức nợ" value={money(c.credit.creditLimit)} />
            <InfoRow label="Nợ dự kiến" value={money(c.exposure)} />
            <InfoRow label="Còn được" value={money(c.available)} />
          </Card>
        )}

        <SectionTitle>Hàng hóa</SectionTitle>
        <Card style={{ gap: 10 }}>
          {(o.lines ?? []).map((l) => (
            <View key={l.id}>
              <Text style={{ fontWeight: "600" }}>{l.description}</Text>
              <Text variant="small">
                Đặt {Number(l.qty).toLocaleString("vi-VN")} · đã giao{" "}
                {Number(l.deliveredQty).toLocaleString("vi-VN")} {l.uomCode} ·{" "}
                {money(l.netAmount)}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </>
  );
}
