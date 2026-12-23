import { router } from "expo-router";
import { View } from "react-native";
import { Badge, Card, EnumBadge, Text } from "@/components/ui";
import { SLA_STATE, TICKET_PRIORITY, TICKET_STATUS } from "@/constants/enums";
import type { SlaInfo, Ticket } from "@/types/crm";
import { dmyhm } from "@/utils/format";

/** Thời gian còn lại theo giờ làm việc, viết gọn. */
export const remainText = (s?: SlaInfo) => {
  if (!s) return "";
  const m = Math.abs(s.remainingMinutes);
  const t =
    m >= 480
      ? `${Math.round((m / 480) * 10) / 10} ngày làm việc`
      : m >= 60
        ? `${Math.floor(m / 60)} giờ ${m % 60} phút`
        : `${m} phút`;
  if (s.state === "breached") return `Quá ${t}`;
  if (s.state === "ok" || s.state === "warning") return `Còn ${t}`;
  return "";
};

/** Chỉ tiêu SLA đang chạy: chưa phản hồi thì xem hạn phản hồi, đã phản hồi thì xem hạn giải quyết. */
export const activeSla = (t: Ticket) =>
  t.sla && !t.firstRespondedAt
    ? { label: "Phản hồi", info: t.sla.firstResponse }
    : { label: "Giải quyết", info: t.sla?.resolution };

export function TicketCard({ t }: { t: Ticket }) {
  const a = activeSla(t);
  return (
    <Card onPress={() => router.push(`/ticket/${t.id}`)} style={{ gap: 4 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text style={{ fontWeight: "700", flex: 1 }} numberOfLines={1}>
          {t.subject}
        </Text>
        <EnumBadge items={TICKET_PRIORITY} code={t.priority} />
      </View>
      <Text variant="muted" numberOfLines={1}>
        {t.code} · {t.customer?.name}
      </Text>
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <EnumBadge items={TICKET_STATUS} code={t.status} />
        {a.info &&
          ["ok", "warning", "breached", "paused"].includes(a.info.state) && (
            <Badge
              text={`${a.label}: ${SLA_STATE[a.info.state].name}`}
              tone={SLA_STATE[a.info.state].tone}
            />
          )}
        <Text variant="small">
          {remainText(a.info) || dmyhm(t.createdDate)}
        </Text>
      </View>
    </Card>
  );
}
