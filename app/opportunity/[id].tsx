import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import {
  Button,
  Card,
  EnumBadge,
  Field,
  InfoRow,
  Loading,
  SectionTitle,
  Select,
  Sheet,
  Text,
} from "@/components/ui";
import { OPPORTUNITY_STATUS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useReasons, useStages } from "@/hooks/options";
import { useOpportunity, useOpportunityActions } from "@/hooks/opportunities";
import { useQuotationList } from "@/hooks/sales";
import { QUOTATION_STATUS } from "@/constants/enums";
import { dmy, dmyhm, money, percent } from "@/utils/format";

type SheetKey = "stage" | "closeDate" | "won" | "lost" | null;

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: o, isLoading, refetch, isRefetching } = useOpportunity(id);
  const stages = useStages();
  const reasons = useReasons("opportunity_lost");
  const a = useOpportunityActions();
  const [sheet, setSheet] = useState<SheetKey>(null);
  const quotes = useQuotationList({ opportunityId: id });
  const [stageId, setStageId] = useState<string>();
  const [note, setNote] = useState("");
  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");
  const [lostReason, setLostReason] = useState<string>();
  const [competitor, setCompetitor] = useState("");
  const [wonAmount, setWonAmount] = useState("");

  if (isLoading || !o) return <Loading />;
  const open = o.status === "open";
  const openStages = (stages.data ?? []).filter((s) => s.stageType === "open");
  const current = stages.data?.find((s) => s.value === o.salesStageId);
  const stageName = (sid?: string) =>
    stages.data?.find((s) => s.value === sid)?.name ?? "—";
  const close = () => setSheet(null);
  const done = (p: Promise<unknown>) => void p.then(close).catch(() => {});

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
          <Text variant="title">{o.name}</Text>
          <Text
            variant="muted"
            onPress={() => router.push(`/customer/${o.customerId}`)}
            style={{ color: colors.primary }}
          >
            {o.customer?.name}
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <EnumBadge items={OPPORTUNITY_STATUS} code={o.status} />
          </View>
        </Card>

        {open && (
          <View style={{ flexDirection: "row", gap: 4 }}>
            {openStages.map((s) => (
              <View
                key={s.value}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    current && s.stageOrder <= current.stageOrder
                      ? colors.primary
                      : colors.border,
                }}
              />
            ))}
          </View>
        )}

        <Card>
          <InfoRow
            label="Giai đoạn"
            value={`${o.salesStage?.name ?? "—"} (${percent(o.probability)})`}
          />
          <InfoRow label="Giá trị" value={money(o.amount)} />
          <InfoRow label="Gia quyền" value={money(o.weightedAmount)} />
          <InfoRow
            label="Dự kiến chốt"
            value={`${dmy(o.expectedCloseDate)}${o.closeDateChangeCount ? ` (đã lùi ${o.closeDateChangeCount} lần)` : ""}`}
          />
          <InfoRow label="Người liên hệ" value={o.contact?.fullName} />
          <InfoRow label="Bước tiếp theo" value={o.nextStep} />
          {o.status === "lost" && (
            <InfoRow label="Lý do thua" value={o.lostReason?.name} />
          )}
          {o.competitor ? (
            <InfoRow label="Đối thủ" value={o.competitor} />
          ) : null}
        </Card>

        {open && (
          <>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                title="Chuyển giai đoạn"
                flex
                kind="outline"
                onPress={() => {
                  setStageId(undefined);
                  setNote("");
                  setSheet("stage");
                }}
              />
              <Button
                title="Đổi ngày chốt"
                flex
                kind="outline"
                onPress={() => {
                  setNewDate(o.expectedCloseDate);
                  setReason("");
                  setSheet("closeDate");
                }}
              />
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                title="Chốt thắng"
                flex
                kind="success"
                onPress={() => {
                  setWonAmount(String(Math.round(Number(o.amount))));
                  setSheet("won");
                }}
              />
              <Button
                title="Chốt thua"
                flex
                kind="danger"
                onPress={() => {
                  setLostReason(undefined);
                  setCompetitor(o.competitor ?? "");
                  setSheet("lost");
                }}
              />
            </View>
          </>
        )}

        <SectionTitle
          right={
            open ? (
              <Text
                style={{ color: colors.primary, fontWeight: "600" }}
                onPress={() =>
                  router.push({
                    pathname: "/quotation/new",
                    params: { opportunityId: o.id },
                  })
                }
              >
                + Báo giá
              </Text>
            ) : undefined
          }
        >
          Báo giá
        </SectionTitle>
        {(quotes.data?.pages.flatMap((p) => p.data) ?? []).map((qt) => (
          <Card
            key={qt.id}
            onPress={() => router.push(`/quotation/${qt.id}`)}
            style={{ gap: 4 }}
          >
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={{ fontWeight: "700" }}>
                {qt.code}
                {qt.revision > 1 ? ` (lần ${qt.revision})` : ""}
              </Text>
              <EnumBadge items={QUOTATION_STATUS} code={qt.status} />
            </View>
            <Text variant="small">
              {money(qt.grandTotal)} · hiệu lực đến {dmy(qt.validUntil)}
            </Text>
          </Card>
        ))}

        <SectionTitle>Lịch sử giai đoạn</SectionTitle>
        <Card style={{ gap: 10 }}>
          {(o.stageLogs ?? []).map((l) => (
            <View key={l.id}>
              <Text style={{ fontWeight: "600" }}>
                {l.fromStageId ? `${stageName(l.fromStageId)} → ` : ""}
                {stageName(l.toStageId)}
              </Text>
              <Text variant="small">
                {dmyhm(l.changedAt)} · {money(l.amount)}
                {l.note ? ` · ${l.note}` : ""}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>

      <Sheet
        visible={sheet === "stage"}
        title="Chuyển giai đoạn"
        onClose={close}
      >
        <Select
          label="Giai đoạn mới"
          required
          value={stageId}
          onChange={setStageId}
          options={openStages
            .filter((s) => s.value !== o.salesStageId)
            .map((s) => ({
              ...s,
              label: `${s.name} (${Number(s.probability)}%)`,
            }))}
        />
        <Field label="Ghi chú" value={note} onChangeText={setNote} multiline />
        <Button
          title="Xác nhận"
          disabled={!stageId}
          loading={a.stage.isPending}
          onPress={() =>
            done(
              a.stage.run({
                id: o.id,
                salesStageId: stageId!,
                note: note || undefined,
              }),
            )
          }
        />
      </Sheet>

      <Sheet
        visible={sheet === "closeDate"}
        title="Đổi ngày dự kiến chốt"
        onClose={close}
      >
        <Field
          label="Ngày mới (yyyy-mm-dd)"
          value={newDate}
          onChangeText={setNewDate}
          autoCapitalize="none"
        />
        <Field
          label="Lý do"
          required
          value={reason}
          onChangeText={setReason}
          multiline
        />
        <Button
          title="Lưu"
          disabled={!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !reason.trim()}
          loading={a.closeDate.isPending}
          onPress={() =>
            done(
              a.closeDate.run({
                id: o.id,
                expectedCloseDate: newDate,
                reason: reason.trim(),
              }),
            )
          }
        />
      </Sheet>

      <Sheet visible={sheet === "won"} title="Chốt thắng" onClose={close}>
        <Field
          label="Giá trị chốt (₫)"
          keyboardType="number-pad"
          value={wonAmount}
          onChangeText={setWonAmount}
        />
        <Button
          title="Chốt thắng"
          kind="success"
          loading={a.won.isPending}
          onPress={() =>
            done(
              a.won.run({
                id: o.id,
                amount: wonAmount ? Number(wonAmount) : undefined,
              }),
            )
          }
        />
      </Sheet>

      <Sheet visible={sheet === "lost"} title="Chốt thua" onClose={close}>
        <Select
          label="Lý do thua"
          required
          value={lostReason}
          onChange={setLostReason}
          options={reasons.data ?? []}
        />
        <Field
          label="Đối thủ"
          value={competitor}
          onChangeText={setCompetitor}
        />
        <Button
          title="Chốt thua"
          kind="danger"
          disabled={!lostReason}
          loading={a.lost.isPending}
          onPress={() =>
            done(
              a.lost.run({
                id: o.id,
                reasonId: lostReason!,
                competitor: competitor || undefined,
              }),
            )
          }
        />
      </Sheet>
    </>
  );
}
