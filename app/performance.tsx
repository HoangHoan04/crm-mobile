import { useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import {
  Badge,
  Button,
  Card,
  Chips,
  Empty,
  Field,
  SectionTitle,
  Sheet,
  Text,
} from "@/components/ui";
import { colors } from "@/constants/theme";
import { useCommission, useCommissionAction, useTargets } from "@/hooks/field";
import { useAuth } from "@/store/auth";
import { dmy, money } from "@/utils/format";

const month = (offset = 0) => {
  const d = new Date();
  d.setMonth(d.getMonth() + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const METRICS = [
  { value: "booked", label: "Doanh số chốt" },
  { value: "revenue", label: "Doanh thu" },
  { value: "collection", label: "Tiền thu" },
];
const STATUS: Record<string, string> = {
  open: "Đang tạm tính",
  locked: "Đã khóa, chờ bạn xác nhận",
  approved: "Đã duyệt",
  exported: "Đã chuyển lương",
};

/** Chỉ tiêu và hoa hồng của tôi; tiền thu tính trước thuế, tại ngày thu. */
export default function PerformanceScreen() {
  const me = useAuth((s) => s.user?.employeeId);
  const [period, setPeriod] = useState(month());
  const [metric, setMetric] = useState("revenue");
  const t = useTargets(period, metric);
  const c = useCommission(period);
  const act = useCommissionAction(period);
  const [dispute, setDispute] = useState(false);
  const [why, setWhy] = useState("");
  const mine = (c.data?.lines ?? []).filter((l) => !me || l.employeeId === me);
  const total = mine.reduce((s, l) => s + Number(l.amount), 0);
  const myStatus = mine.find((l) => l.status)?.status;
  const rows = (t.data ?? []).filter(
    (r) => r.level !== "employee" || !me || r.employeeId === me,
  );
  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={
        <RefreshControl
          refreshing={t.isFetching || c.isFetching}
          onRefresh={() => {
            void t.refetch();
            void c.refetch();
          }}
        />
      }
    >
      <Chips
        items={[
          { value: month(-1), label: "Tháng trước" },
          { value: month(), label: "Tháng này" },
        ]}
        value={period}
        onChange={(v) => setPeriod(v || month())}
      />
      <SectionTitle>Chỉ tiêu</SectionTitle>
      <Chips
        items={METRICS}
        value={metric}
        onChange={(v) => setMetric(v || "revenue")}
      />
      {rows.length ? (
        rows.map((r) => (
          <Card key={r.id} style={{ gap: 6 }}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={{ fontWeight: "700" }}>{r.name}</Text>
              <Badge
                text={r.onTrack ? "Đúng tiến độ" : "Chậm"}
                tone={r.onTrack ? "success" : "warning"}
              />
            </View>
            <View
              style={{
                height: 8,
                backgroundColor: colors.border,
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${Math.min(100, r.achievedPercent ?? 0)}%`,
                  height: 8,
                  backgroundColor: r.onTrack ? colors.success : colors.warning,
                }}
              />
            </View>
            <Text variant="small">
              {money(r.actual)} / {money(r.target)} · đạt{" "}
              {r.achievedPercent ?? 0}% · thời gian đã qua {r.timePercent ?? 0}%
            </Text>
          </Card>
        ))
      ) : (
        <Empty
          text={
            t.isError
              ? "Bạn chưa có quyền xem chỉ tiêu"
              : "Chưa được giao chỉ tiêu"
          }
          icon="flag-outline"
        />
      )}
      <SectionTitle>Hoa hồng</SectionTitle>
      {c.data ? (
        <Card style={{ gap: 6 }}>
          <Text variant="label">
            {c.data.preview
              ? "Đang tạm tính"
              : (STATUS[c.data.status] ?? c.data.status)}
          </Text>
          <Text style={{ fontSize: 22, fontWeight: "700" }}>
            {money(total)}
          </Text>
          {myStatus && (
            <Text variant="small">
              Trạng thái của bạn:{" "}
              {myStatus === "confirmed"
                ? "đã xác nhận"
                : myStatus === "disputed"
                  ? "đang khiếu nại"
                  : "chờ xác nhận"}
            </Text>
          )}
          {c.data.status === "locked" && mine.length > 0 && (
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button
                flex
                small
                title="Xác nhận"
                loading={act.isPending}
                onPress={() => void act.run({}).catch(() => {})}
              />
              <Button
                flex
                small
                kind="outline"
                title="Khiếu nại"
                onPress={() => setDispute(true)}
              />
            </View>
          )}
        </Card>
      ) : (
        <Empty
          text={
            c.isError ? "Bạn chưa có quyền xem hoa hồng" : "Chưa có dữ liệu"
          }
          icon="cash-outline"
        />
      )}
      {mine.map((l, i) => (
        <Card
          key={l.id ?? i}
          style={{ flexDirection: "row", justifyContent: "space-between" }}
        >
          <View>
            <Text style={{ fontWeight: "600" }}>{l.orderCode}</Text>
            <Text variant="small">
              Thu {dmy(l.allocatedDate)} · {money(l.baseAmount)} trước thuế ·
              phần {Number(l.sharePercent)}%
            </Text>
          </View>
          <Text style={{ fontWeight: "700" }}>{money(l.amount)}</Text>
        </Card>
      ))}
      <Sheet
        visible={dispute}
        title={`Khiếu nại hoa hồng ${period}`}
        onClose={() => setDispute(false)}
      >
        <Field
          label="Nội dung"
          required
          multiline
          value={why}
          onChangeText={setWhy}
          placeholder="Khoản nào sai, sai thế nào"
        />
        <Button
          title="Gửi khiếu nại"
          kind="danger"
          disabled={!why.trim()}
          loading={act.isPending}
          onPress={() =>
            void act
              .run({ dispute: why.trim() })
              .then(() => setDispute(false))
              .catch(() => {})
          }
        />
      </Sheet>
    </ScrollView>
  );
}
