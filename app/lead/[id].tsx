import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, RefreshControl, ScrollView, View } from "react-native";
import { DuplicateNotice } from "@/components/DuplicateNotice";
import {
  Button,
  Card,
  EnumBadge,
  Field,
  InfoRow,
  Loading,
  Select,
  Sheet,
  Text,
} from "@/components/ui";
import { LEAD_RATING, LEAD_STATUS, LEAD_TRANSITIONS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useLead, useLeadActions } from "@/hooks/leads";
import { useCustomerOptions, useReasons, useStages } from "@/hooks/options";
import { addDays, dmy, dmyhm, isOverdue, money, ymd } from "@/utils/format";

type SheetKey = "nurture" | "disqualify" | "convert" | null;

export default function LeadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: l, isLoading, refetch, isRefetching } = useLead(id);
  const a = useLeadActions();
  const reasons = useReasons("lead_disqualify");
  const stages = useStages();
  const [sheet, setSheet] = useState<SheetKey>(null);
  const [nurtureDays, setNurtureDays] = useState("30");
  const [reasonId, setReasonId] = useState<string>();
  const [customerKw, setCustomerKw] = useState("");
  const customers = useCustomerOptions(customerKw);
  const [existingCustomerId, setExistingCustomerId] = useState<string>();
  const [withOpp, setWithOpp] = useState(true);
  const [amount, setAmount] = useState("");
  const [closeIn, setCloseIn] = useState("30");
  const [stageId, setStageId] = useState<string>();

  if (isLoading || !l) return <Loading />;
  const can = (to: string) => LEAD_TRANSITIONS[l.status]?.includes(to);
  const overdue =
    isOverdue(l.firstContactDueAt, l.firstContactedAt) &&
    !["converted", "disqualified"].includes(l.status);

  const call = () => {
    if (!l.phone) return;
    void Linking.openURL(`tel:${l.phone.replace(/\s/g, "")}`);
  };

  return (
    <>
      <Stack.Screen options={{ title: l.code }} />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        <Card style={{ gap: 6 }}>
          <Text variant="title">{l.fullName}</Text>
          <Text variant="muted">
            {l.companyName ?? "Cá nhân"}
            {l.jobTitle ? ` · ${l.jobTitle}` : ""}
          </Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <EnumBadge items={LEAD_STATUS} code={l.status} />
            <EnumBadge items={LEAD_RATING} code={l.rating} />
          </View>
          {overdue && (
            <Text style={{ color: colors.danger, fontWeight: "700" }}>
              Quá hạn liên hệ lần đầu ({dmyhm(l.firstContactDueAt)})
            </Text>
          )}
        </Card>

        {l.status !== "converted" && <DuplicateNotice items={l.duplicates} />}

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button
            title="Gọi"
            onPress={call}
            disabled={!l.phone}
            flex
            kind="outline"
          />
          {can("contacted") && (
            <Button
              title="Đã liên hệ"
              flex
              kind="outline"
              onPress={() => void a.contacted.run(l.id).catch(() => {})}
              loading={a.contacted.isPending}
            />
          )}
          {can("qualified") && (
            <Button
              title="Đủ điều kiện"
              flex
              kind="outline"
              onPress={() => void a.qualify.run(l.id).catch(() => {})}
              loading={a.qualify.isPending}
            />
          )}
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {can("nurturing") && (
            <Button
              title="Nuôi dưỡng"
              flex
              kind="outline"
              onPress={() => setSheet("nurture")}
            />
          )}
          {can("disqualified") && (
            <Button
              title="Loại"
              flex
              kind="danger"
              onPress={() => setSheet("disqualify")}
            />
          )}
        </View>
        {can("converted") && (
          <Button
            title="Chuyển thành khách hàng & cơ hội"
            onPress={() => {
              setAmount(
                l.expectedAmount
                  ? String(Math.round(Number(l.expectedAmount)))
                  : "",
              );
              setSheet("convert");
            }}
          />
        )}

        {l.status === "converted" && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            {l.convertedCustomerId && (
              <Button
                title="Xem khách hàng"
                flex
                kind="outline"
                onPress={() =>
                  router.push(`/customer/${l.convertedCustomerId}`)
                }
              />
            )}
            {l.convertedOpportunityId && (
              <Button
                title="Xem cơ hội"
                flex
                kind="outline"
                onPress={() =>
                  router.push(`/opportunity/${l.convertedOpportunityId}`)
                }
              />
            )}
          </View>
        )}

        <Card>
          <InfoRow label="Điện thoại" value={l.phone} />
          <InfoRow label="Email" value={l.email} />
          <InfoRow label="Nguồn" value={l.leadSource?.name} />
          <InfoRow label="Giá trị dự kiến" value={money(l.expectedAmount)} />
          <InfoRow
            label="Phụ trách"
            value={l.ownerEmployee?.fullName ?? "Chưa giao"}
          />
          <InfoRow label="Liên hệ lần đầu" value={dmyhm(l.firstContactedAt)} />
          {l.status === "nurturing" && (
            <InfoRow label="Hẹn lại" value={dmy(l.nurtureUntil)} />
          )}
          {l.status === "disqualified" && (
            <InfoRow label="Lý do loại" value={l.disqualifyReason?.name} />
          )}
          {l.need ? (
            <View style={{ paddingTop: 8 }}>
              <Text variant="label">Nhu cầu</Text>
              <Text>{l.need}</Text>
            </View>
          ) : null}
        </Card>
      </ScrollView>

      <Sheet
        visible={sheet === "nurture"}
        title="Chuyển sang nuôi dưỡng"
        onClose={() => setSheet(null)}
      >
        <Field
          label="Hẹn liên hệ lại sau bao nhiêu ngày"
          keyboardType="number-pad"
          value={nurtureDays}
          onChangeText={setNurtureDays}
        />
        <Text variant="muted">
          Ngày hẹn: {dmy(addDays(Number(nurtureDays) || 0))}
        </Text>
        <Button
          title="Xác nhận"
          loading={a.nurture.isPending}
          disabled={!(Number(nurtureDays) > 0)}
          onPress={() =>
            void a.nurture
              .run({
                id: l.id,
                nurtureUntil: ymd(addDays(Number(nurtureDays))),
              })
              .then(() => setSheet(null))
              .catch(() => {})
          }
        />
      </Sheet>

      <Sheet
        visible={sheet === "disqualify"}
        title="Loại tiềm năng"
        onClose={() => setSheet(null)}
      >
        <Select
          label="Lý do"
          required
          value={reasonId}
          onChange={setReasonId}
          options={reasons.data ?? []}
        />
        <Button
          title="Loại"
          kind="danger"
          disabled={!reasonId}
          loading={a.disqualify.isPending}
          onPress={() =>
            void a.disqualify
              .run({ id: l.id, reasonId: reasonId! })
              .then(() => setSheet(null))
              .catch(() => {})
          }
        />
      </Sheet>

      <Sheet
        visible={sheet === "convert"}
        title="Chuyển đổi tiềm năng"
        onClose={() => setSheet(null)}
      >
        <Select
          label="Gắn vào khách hàng có sẵn"
          placeholder={`Tạo mới: ${l.companyName ?? l.fullName}`}
          value={existingCustomerId}
          onChange={setExistingCustomerId}
          options={customers.data ?? []}
          onSearch={setCustomerKw}
        />
        <Button
          title={withOpp ? "✓ Tạo cơ hội bán hàng" : "Không tạo cơ hội"}
          kind="outline"
          onPress={() => setWithOpp(!withOpp)}
        />
        {withOpp && (
          <>
            <Select
              label="Giai đoạn"
              placeholder="Giai đoạn mở đầu tiên"
              value={stageId}
              onChange={setStageId}
              options={(stages.data ?? []).filter(
                (s) => s.stageType === "open",
              )}
            />
            <Field
              label="Giá trị (₫)"
              keyboardType="number-pad"
              value={amount}
              onChangeText={setAmount}
            />
            <Field
              label="Dự kiến chốt sau (ngày)"
              keyboardType="number-pad"
              value={closeIn}
              onChangeText={setCloseIn}
            />
          </>
        )}
        <Text variant="small">Không thể hoàn tác sau khi chuyển đổi.</Text>
        <Button
          title="Chuyển đổi"
          loading={a.convert.isPending}
          onPress={() =>
            void a.convert
              .run({
                id: l.id,
                existingCustomerId,
                opportunity: withOpp
                  ? {
                      expectedCloseDate: ymd(addDays(Number(closeIn) || 30)),
                      amount: amount ? Number(amount) : undefined,
                      salesStageId: stageId,
                    }
                  : undefined,
              })
              .then((r) => {
                setSheet(null);
                const oppId = r.data?.opportunityId;
                if (oppId) router.replace(`/opportunity/${oppId}`);
              })
              .catch(() => {})
          }
        />
      </Sheet>
    </>
  );
}
