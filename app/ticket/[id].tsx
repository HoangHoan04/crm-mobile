import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, RefreshControl, ScrollView, View } from "react-native";
import { remainText } from "@/components/TicketCard";
import {
  Badge,
  Button,
  Card,
  Chips,
  EnumBadge,
  Field,
  InfoRow,
  Loading,
  SectionTitle,
  Sheet,
  Text,
} from "@/components/ui";
import {
  SLA_STATE,
  TICKET_CHANNEL,
  TICKET_PRIORITY,
  TICKET_STATUS,
  TICKET_TYPE,
} from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useTicket, useTicketAction } from "@/hooks/tickets";
import { useAuth } from "@/store/auth";
import type { SlaInfo, TicketComment } from "@/types/crm";
import { dmyhm } from "@/utils/format";

type Kind = "reply" | "internal" | "customer";
type SheetKey = null | "wait" | "resolve" | "reopen" | "csat";

const KIND: Record<TicketComment["kind"], { label: string; bg: string }> = {
  reply: { label: "Trả lời khách", bg: colors.primarySoft },
  internal: { label: "Ghi chú nội bộ", bg: colors.warningSoft },
  customer: { label: "Khách", bg: "#fff" },
  auto: { label: "Thư tự động", bg: "#F1F5F9" },
  system: { label: "Hệ thống", bg: "#F1F5F9" },
};

function SlaRow({
  label,
  due,
  info,
  doneAt,
}: {
  label: string;
  due: string;
  info?: SlaInfo;
  doneAt?: string | null;
}) {
  if (!info) return null;
  const s = SLA_STATE[info.state];
  const pct = Math.min(
    100,
    info.state === "breached" || info.state === "missed"
      ? 100
      : info.state === "met"
        ? 100
        : info.usedPercent,
  );
  const bar =
    info.state === "breached" || info.state === "missed"
      ? colors.danger
      : info.state === "warning"
        ? colors.warning
        : colors.success;
  return (
    <View style={{ gap: 4 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={{ fontWeight: "600" }}>{label}</Text>
        <Badge text={s.name} tone={s.tone} />
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: "#E2E8F0" }}>
        <View
          style={{
            width: `${pct}%`,
            height: 6,
            borderRadius: 3,
            backgroundColor: bar,
          }}
        />
      </View>
      <Text variant="small">
        Hạn {dmyhm(due)}
        {doneAt
          ? ` · xong ${dmyhm(doneAt)}`
          : remainText(info)
            ? ` · ${remainText(info)}`
            : ""}
      </Text>
    </View>
  );
}

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const { data: t, isLoading, refetch, isRefetching } = useTicket(id);
  const act = useTicketAction();
  const [kind, setKind] = useState<Kind>("reply");
  const [body, setBody] = useState("");
  const [sheet, setSheet] = useState<SheetKey>(null);
  const [text, setText] = useState("");
  const [cause, setCause] = useState("");
  const [score, setScore] = useState("5");
  if (isLoading || !t) return <Loading />;

  const open = ["new", "in_progress", "waiting_customer"].includes(t.status);
  const close = () => setSheet(null);
  const run = (action: string, payload?: unknown) =>
    act.run({ id: t.id, action, body: payload });
  const done = (p: Promise<unknown>) => void p.then(close).catch(() => {});
  const openSheet = (k: SheetKey) => {
    setText("");
    setCause("");
    setSheet(k);
  };
  const send = () => {
    if (!body.trim()) return;
    void run("comments", { kind, body: body.trim() })
      .then(() => setBody(""))
      .catch(() => {});
  };

  return (
    <>
      <Stack.Screen options={{ title: t.code }} />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        <Card style={{ gap: 6 }}>
          <Text variant="h2">{t.subject}</Text>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            <EnumBadge items={TICKET_STATUS} code={t.status} />
            <EnumBadge items={TICKET_PRIORITY} code={t.priority} />
            <EnumBadge items={TICKET_TYPE} code={t.ticketType} />
          </View>
          <InfoRow
            label="Khách hàng"
            value={
              <Text
                style={{ color: colors.primary, fontWeight: "600" }}
                onPress={() => router.push(`/customer/${t.customerId}`)}
              >
                {t.customer?.name}
              </Text>
            }
          />
          {t.contact && <InfoRow label="Liên hệ" value={t.contact.fullName} />}
          {(t.contact?.phone || t.customer?.phone) && (
            <InfoRow
              label="Gọi"
              value={
                <Text
                  style={{ color: colors.primary, fontWeight: "600" }}
                  onPress={() =>
                    void Linking.openURL(
                      `tel:${t.contact?.phone || t.customer?.phone}`,
                    )
                  }
                >
                  {t.contact?.phone || t.customer?.phone}
                </Text>
              }
            />
          )}
          <InfoRow
            label="Kênh"
            value={TICKET_CHANNEL[t.channel]?.name ?? t.channel}
          />
          <InfoRow
            label="Người xử lý"
            value={t.assignee?.fullName ?? "Chưa giao"}
          />
          {t.description ? <Text variant="muted">{t.description}</Text> : null}
        </Card>

        {t.status === "waiting_customer" && (
          <Card style={{ backgroundColor: colors.warningSoft }}>
            <Text style={{ fontWeight: "700", color: colors.warning }}>
              Đang chờ khách · SLA tạm dừng
            </Text>
            <Text>{t.waitingFor}</Text>
          </Card>
        )}

        <Card style={{ gap: 12 }}>
          <SlaRow
            label="Phản hồi đầu tiên"
            due={t.firstResponseDueAt}
            info={t.sla?.firstResponse}
            doneAt={t.firstRespondedAt}
          />
          <SlaRow
            label="Giải quyết"
            due={t.resolutionDueAt}
            info={t.sla?.resolution}
            doneAt={t.resolvedAt}
          />
        </Card>

        {open && (
          <View style={{ gap: 10 }}>
            {!t.assignee && me && (
              <Button
                title="Nhận phiếu này"
                onPress={() =>
                  void run("assign", { assigneeEmployeeId: me }).catch(() => {})
                }
                loading={act.isPending}
              />
            )}
            <View style={{ flexDirection: "row", gap: 10 }}>
              {t.status === "waiting_customer" ? (
                <Button
                  title="Tiếp tục xử lý"
                  flex
                  kind="outline"
                  onPress={() => void run("resume").catch(() => {})}
                />
              ) : (
                <Button
                  title="Chờ khách"
                  flex
                  kind="outline"
                  onPress={() => openSheet("wait")}
                />
              )}
              <Button
                title="Giải quyết"
                flex
                kind="success"
                onPress={() => openSheet("resolve")}
              />
            </View>
          </View>
        )}
        {t.status === "resolved" && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button
              title="Khách đánh giá"
              flex
              kind="outline"
              onPress={() => openSheet("csat")}
            />
            <Button
              title="Đóng phiếu"
              flex
              onPress={() => void run("close").catch(() => {})}
            />
          </View>
        )}
        {(t.status === "resolved" || t.status === "closed") && (
          <Button
            title="Mở lại"
            kind="ghost"
            onPress={() => openSheet("reopen")}
          />
        )}
        {t.resolution ? (
          <Card style={{ backgroundColor: colors.successSoft }}>
            <Text style={{ fontWeight: "700", color: colors.success }}>
              Cách giải quyết
            </Text>
            <Text>{t.resolution}</Text>
          </Card>
        ) : null}

        <SectionTitle>Trao đổi</SectionTitle>
        {(t.comments ?? []).map((c) => (
          <View
            key={c.id}
            style={{
              backgroundColor: KIND[c.kind].bg,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 10,
              gap: 4,
              marginLeft: c.kind === "customer" ? 0 : 24,
              marginRight: c.kind === "customer" ? 24 : 0,
            }}
          >
            <Text variant="small">
              <Text style={{ fontWeight: "700", fontSize: 12 }}>
                {KIND[c.kind].label}
              </Text>
              {c.authorName ? ` · ${c.authorName}` : ""} ·{" "}
              {dmyhm(c.createdDate)}
            </Text>
            <Text>{c.body}</Text>
          </View>
        ))}

        {t.status !== "closed" && (
          <Card style={{ gap: 8, padding: 0, paddingVertical: 8 }}>
            <Chips
              items={[
                { label: "Trả lời khách", value: "reply" as const },
                { label: "Ghi chú nội bộ", value: "internal" as const },
                { label: "Ghi lời khách", value: "customer" as const },
              ]}
              value={kind}
              onChange={(v) => setKind((v || "reply") as Kind)}
            />
            <View style={{ paddingHorizontal: 12, gap: 8 }}>
              <Field
                label={
                  kind === "reply"
                    ? "Nội dung gửi khách (tính là phản hồi đầu tiên)"
                    : kind === "internal"
                      ? "Chỉ người trong công ty thấy"
                      : "Khách nói gì (phiếu đang chờ sẽ tự tiếp tục)"
                }
                multiline
                value={body}
                onChangeText={setBody}
              />
              <Button
                title="Gửi"
                onPress={send}
                loading={act.isPending}
                disabled={!body.trim()}
              />
            </View>
          </Card>
        )}
      </ScrollView>

      <Sheet visible={sheet === "wait"} title="Chờ khách" onClose={close}>
        <Text variant="muted">
          SLA tạm dừng cho tới khi khách phản hồi. Ghi rõ đang chờ khách việc
          gì.
        </Text>
        <Field
          label="Đang chờ"
          required
          value={text}
          onChangeText={setText}
          placeholder="VD: Ảnh chụp lỗi và số sê-ri"
        />
        <Button
          title="Xác nhận"
          disabled={!text.trim()}
          loading={act.isPending}
          onPress={() => done(run("wait", { waitingFor: text.trim() }))}
        />
      </Sheet>
      <Sheet visible={sheet === "resolve"} title="Giải quyết" onClose={close}>
        <Field
          label="Cách giải quyết"
          required
          multiline
          value={text}
          onChangeText={setText}
        />
        <Field label="Nguyên nhân gốc" value={cause} onChangeText={setCause} />
        <Button
          title="Xác nhận"
          kind="success"
          disabled={!text.trim()}
          loading={act.isPending}
          onPress={() =>
            done(
              run("resolve", {
                resolution: text.trim(),
                rootCause: cause.trim() || undefined,
              }),
            )
          }
        />
      </Sheet>
      <Sheet visible={sheet === "reopen"} title="Mở lại phiếu" onClose={close}>
        <Text variant="muted">
          Chỉ mở lại được trong vài ngày sau khi giải quyết; quá hạn thì tạo
          phiếu mới.
        </Text>
        <Field label="Lý do" required value={text} onChangeText={setText} />
        <Button
          title="Mở lại"
          disabled={!text.trim()}
          loading={act.isPending}
          onPress={() => done(run("reopen", { reason: text.trim() }))}
        />
      </Sheet>
      <Sheet visible={sheet === "csat"} title="Khách đánh giá" onClose={close}>
        <Chips
          items={["1", "2", "3", "4", "5"].map((v) => ({
            label: `${v} ★`,
            value: v,
          }))}
          value={score}
          onChange={(v) => setScore(v || "5")}
        />
        <Field label="Nhận xét" value={text} onChangeText={setText} />
        <Button
          title="Lưu"
          loading={act.isPending}
          onPress={() =>
            done(
              run("csat", {
                score: Number(score),
                comment: text.trim() || undefined,
              }),
            )
          }
        />
      </Sheet>
    </>
  );
}
