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
import { DIST_ORDER_STATUS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useDistOrder, useDistOrderAction } from "@/hooks/channel";
import { dmy, money } from "@/utils/format";

export default function DistOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: o, isLoading, refetch, isRefetching } = useDistOrder(id);
  const act = useDistOrderAction();
  if (isLoading || !o) return <Loading />;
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
          <Text variant="h2">{o.outlet?.name}</Text>
          <EnumBadge items={DIST_ORDER_STATUS} code={o.status} />
          <InfoRow label="Nhà phân phối" value={o.distributor?.name} />
          <InfoRow label="Ngày" value={dmy(o.orderDate)} />
          <InfoRow label="Người lấy đơn" value={o.employee?.fullName} />
          <InfoRow label="Giá trị" value={money(o.totalAmount)} />
          {o.note ? <Text variant="muted">{o.note}</Text> : null}
        </Card>
        {o.outOfTerritory && (
          <Card style={{ backgroundColor: colors.warningSoft }}>
            <Text style={{ fontWeight: "700", color: colors.warning }}>
              Ngoài địa bàn
            </Text>
            <Text>
              Điểm bán này không thuộc nhà phân phối đã chọn. Quản lý kênh sẽ
              kiểm tra.
            </Text>
          </Card>
        )}
        {o.overStock && (
          <Card style={{ backgroundColor: colors.dangerSoft }}>
            <Text style={{ fontWeight: "700", color: colors.danger }}>
              Vượt tồn nhà phân phối
            </Text>
            <Text>Nhà phân phối có thể không đủ hàng để giao.</Text>
          </Card>
        )}
        {o.status === "draft" && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button
              flex
              title="Xác nhận đơn"
              onPress={() =>
                void act.run({ id: o.id, action: "confirm" }).catch(() => {})
              }
              loading={act.isPending}
            />
            <Button
              flex
              kind="outline"
              title="Hủy"
              onPress={() =>
                void act.run({ id: o.id, action: "cancel" }).catch(() => {})
              }
            />
          </View>
        )}
        <SectionTitle>Hàng</SectionTitle>
        <Card style={{ gap: 10 }}>
          {(o.lines ?? []).map((l) => (
            <View key={l.id}>
              <Text style={{ fontWeight: "600" }}>{l.product?.name}</Text>
              <Text variant="small">
                {Number(l.qty).toLocaleString("vi-VN")} × {money(l.unitPrice)} ={" "}
                {money(l.amount)}
                {Number(l.returnedQty)
                  ? ` · điểm bán trả ${Number(l.returnedQty)}`
                  : ""}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </>
  );
}
