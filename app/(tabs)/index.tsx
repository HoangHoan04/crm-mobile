import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { RefreshControl, ScrollView, View } from "react-native";
import { Badge, Card, Empty, SectionTitle, Text } from "@/components/ui";
import { colors } from "@/constants/theme";
import { useLeadCount } from "@/hooks/leads";
import { useForecast, useOpportunities } from "@/hooks/opportunities";
import { useAwaitingApprovalCount } from "@/hooks/sales";
import { useMyTicketSummary } from "@/hooks/tickets";
import { useMyActivitySummary, useMyDay } from "@/hooks/field";
import { useAuth } from "@/store/auth";
import { addDays, dmy, money, shortMoney, ymd } from "@/utils/format";

/** Màn hình đầu ngày của nhân viên kinh doanh: việc cần gọi, cơ hội sắp chốt, số dự báo của mình. */
export default function TodayScreen() {
  const user = useAuth((s) => s.user);
  const me = user?.employeeId ?? undefined;
  const overdue = useLeadCount({
    ownerEmployeeId: me,
    overdueFirstContact: true,
  });
  const fresh = useLeadCount({ ownerEmployeeId: me, status: "new" });
  const closing = useOpportunities(
    {
      ownerEmployeeId: me,
      status: "open",
      closeFrom: ymd(new Date()),
      closeTo: ymd(addDays(14)),
    },
    10,
  );
  const now = new Date();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const awaiting = useAwaitingApprovalCount();
  const tickets = useMyTicketSummary();
  const acts = useMyActivitySummary();
  const day = useMyDay();
  const forecast = useForecast(
    ymd(new Date(now.getFullYear(), now.getMonth(), 1)),
    ymd(monthEnd),
    me,
  );

  const refreshing = overdue.isFetching || closing.isFetching;
  const refetch = () => {
    void overdue.refetch();
    void fresh.refetch();
    void closing.refetch();
    void forecast.refetch();
    void awaiting.refetch();
    void tickets.refetch();
    void acts.refetch();
    void day.refetch();
  };

  const t = forecast.data?.total;
  // Vai trò không có quyền bán hàng (VD chăm sóc khách hàng): ẩn các khối bán hàng.
  const sales = !overdue.isError;
  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refetch} />
      }
    >
      <Text variant="title">Chào {user?.fullName ?? ""}</Text>
      {!me && (
        <Card style={{ backgroundColor: colors.warningSoft }}>
          <Text>
            Tài khoản này chưa gắn nhân viên nên đang xem số liệu của cả công
            ty.
          </Text>
        </Card>
      )}
      {sales && (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Card
            style={{ flex: 1 }}
            onPress={() =>
              router.push({ pathname: "/leads", params: { overdue: "1" } })
            }
          >
            <Ionicons name="alarm-outline" size={22} color={colors.danger} />
            <Text
              variant="title"
              style={{
                color:
                  (overdue.data?.total ?? 0) > 0 ? colors.danger : colors.text,
              }}
            >
              {overdue.data?.total ?? "–"}
            </Text>
            <Text variant="muted">Quá hạn liên hệ</Text>
          </Card>
          <Card
            style={{ flex: 1 }}
            onPress={() =>
              router.push({ pathname: "/leads", params: { status: "new" } })
            }
          >
            <Ionicons name="sparkles-outline" size={22} color={colors.info} />
            <Text variant="title">{fresh.data?.total ?? "–"}</Text>
            <Text variant="muted">Tiềm năng mới</Text>
          </Card>
        </View>
      )}

      {acts.data && (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Card style={{ flex: 1 }} onPress={() => router.push("/activities")}>
            <Ionicons
              name="checkbox-outline"
              size={22}
              color={acts.data.overdue ? colors.danger : colors.primary}
            />
            <Text variant="title">{acts.data.today}</Text>
            <Text variant="muted">
              Việc hôm nay
              {acts.data.overdue ? ` · ${acts.data.overdue} quá hạn` : ""}
            </Text>
          </Card>
          {day.data &&
          (day.data.planned > 0 || day.data.extraVisits.length > 0) ? (
            <Card style={{ flex: 1 }} onPress={() => router.push("/route")}>
              <Ionicons name="map-outline" size={22} color={colors.success} />
              <Text variant="title">
                {day.data.visited}/{day.data.planned}
              </Text>
              <Text variant="muted">Điểm đã ghé hôm nay</Text>
            </Card>
          ) : (
            <Card
              style={{ flex: 1 }}
              onPress={() => router.push("/performance")}
            >
              <Ionicons name="flag-outline" size={22} color={colors.violet} />
              <Text variant="title">%</Text>
              <Text variant="muted">Chỉ tiêu & hoa hồng</Text>
            </Card>
          )}
        </View>
      )}

      {(awaiting.data?.total ?? 0) > 0 && (
        <Card
          onPress={() => router.push("/sales")}
          style={{
            backgroundColor: colors.warningSoft,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={22}
            color={colors.warning}
          />
          <Text style={{ flex: 1, fontWeight: "600" }}>
            {awaiting.data?.total} báo giá chờ bạn duyệt
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.warning} />
        </Card>
      )}

      {tickets.data && (
        <Card
          onPress={() =>
            router.push({
              pathname: "/tickets",
              params: { mode: me ? "mine" : "open" },
            })
          }
          style={{
            backgroundColor: tickets.data?.breached
              ? colors.dangerSoft
              : colors.infoSoft,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Ionicons
            name="headset-outline"
            size={22}
            color={tickets.data?.breached ? colors.danger : colors.info}
          />
          <Text style={{ flex: 1, fontWeight: "600" }}>
            {tickets.data.open
              ? `${tickets.data.open} phiếu yêu cầu của tôi đang mở`
              : "Phiếu yêu cầu"}
            {tickets.data.breached ? ` · ${tickets.data.breached} quá hạn` : ""}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Card>
      )}

      {sales && (
        <>
          <Card>
            <Text variant="label">Tháng này</Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 8,
              }}
            >
              {[
                ["Đã thắng", t?.won, colors.success],
                ["Cam kết", t?.commit, colors.info],
                ["Gia quyền", t?.weighted, colors.text],
              ].map(([l, v, c]) => (
                <View key={l as string}>
                  <Text variant="small">{l as string}</Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "700",
                      color: c as string,
                    }}
                  >
                    {shortMoney(v as number)}
                  </Text>
                </View>
              ))}
            </View>
          </Card>

          <SectionTitle>Sắp chốt trong 14 ngày</SectionTitle>
          {closing.data?.data.length ? (
            closing.data.data.map((o) => (
              <Card
                key={o.id}
                onPress={() => router.push(`/opportunity/${o.id}`)}
                style={{ gap: 4 }}
              >
                <Text style={{ fontWeight: "700" }}>{o.name}</Text>
                <Text variant="muted">{o.customer?.name}</Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Badge text={o.salesStage?.name ?? ""} tone="info" />
                  <Text style={{ fontWeight: "600" }}>
                    {money(o.amount)} · {dmy(o.expectedCloseDate)}
                  </Text>
                </View>
              </Card>
            ))
          ) : (
            <Empty
              text="Không có cơ hội nào sắp chốt"
              icon="calendar-outline"
            />
          )}
        </>
      )}

      {overdue.data?.data.length ? (
        <>
          <SectionTitle>Cần gọi ngay</SectionTitle>
          {overdue.data.data.map((l) => (
            <Card key={l.id} onPress={() => router.push(`/lead/${l.id}`)}>
              <Text style={{ fontWeight: "700" }}>{l.fullName}</Text>
              <Text variant="muted">
                {l.companyName ?? "Cá nhân"} · {l.phone ?? "chưa có số"}
              </Text>
            </Card>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}
