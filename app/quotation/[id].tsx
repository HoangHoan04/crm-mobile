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
import { QUOTATION_STATUS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import {
  useQuotation,
  useQuotationAction,
  usePaymentTerms,
} from "@/hooks/sales";
import { dmy, dmyhm, money } from "@/utils/format";

const ACTION = {
  submit: "Gửi duyệt",
  approve: "Duyệt",
  reject: "Trả lại",
  recall: "Rút lại",
} as Record<string, string>;

export default function QuotationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: q, isLoading, refetch, isRefetching } = useQuotation(id);
  const act = useQuotationAction();
  const terms = usePaymentTerms();
  const [sheet, setSheet] = useState<null | "return" | "order">(null);
  const [comment, setComment] = useState("");
  const [termId, setTermId] = useState<string>();

  if (isLoading || !q) return <Loading />;
  const run = (action: string, body?: unknown, post?: boolean) =>
    act.run({ id: q.id, action, body, post }).catch(() => undefined);
  const s = q.status;

  return (
    <>
      <Stack.Screen
        options={{
          title: `${q.code}${q.revision > 1 ? ` · lần ${q.revision}` : ""}`,
        }}
      />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        <Card style={{ gap: 6 }}>
          <Text variant="h2">{q.customer?.name}</Text>
          <EnumBadge items={QUOTATION_STATUS} code={s} />
          <InfoRow label="Tổng thanh toán" value={money(q.grandTotal)} />
          <InfoRow
            label="Tổng chiết khấu"
            value={`${Number(q.totalDiscountPercent)}%`}
          />
          <InfoRow
            label="Cần duyệt"
            value={
              q.requiredApprovalLevel > 0
                ? (q.requiredApprover ?? `Mức ${q.requiredApprovalLevel}`)
                : "Tự quyết"
            }
          />
          {q.marginPercent != null && (
            <InfoRow label="Lãi gộp" value={`${q.marginPercent}%`} />
          )}
          <InfoRow label="Hiệu lực đến" value={dmy(q.validUntil)} />
          <InfoRow label="Người bán" value={q.ownerEmployee?.fullName} />
          {q.belowFloor && (
            <Text style={{ color: colors.danger }}>
              Có dòng bán dưới giá sàn
            </Text>
          )}
        </Card>

        <View style={{ gap: 10 }}>
          {s === "draft" && (
            <Button
              title="Gửi duyệt"
              onPress={() => void run("submit")}
              loading={act.isPending}
            />
          )}
          {s === "pending" && (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                title="Duyệt"
                kind="success"
                flex
                onPress={() => void run("approve")}
                loading={act.isPending}
              />
              <Button
                title="Trả lại"
                kind="danger"
                flex
                onPress={() => {
                  setComment("");
                  setSheet("return");
                }}
              />
            </View>
          )}
          {s === "approved" && (
            <Button
              title="Đã gửi cho khách"
              onPress={() => void run("sent")}
              loading={act.isPending}
            />
          )}
          {s === "sent" && (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                title="Khách chấp nhận"
                kind="success"
                flex
                onPress={() => void run("accept")}
              />
              <Button
                title="Khách từ chối"
                kind="danger"
                flex
                onPress={() => void run("reject")}
              />
            </View>
          )}
          {s === "accepted" && (
            <Button title="Lập đơn hàng" onPress={() => setSheet("order")} />
          )}
        </View>

        <SectionTitle>Hàng hóa</SectionTitle>
        <Card style={{ gap: 10 }}>
          {(q.lines ?? []).map((l) => (
            <View key={l.id} style={{ gap: 2 }}>
              <Text style={{ fontWeight: "600" }}>{l.description}</Text>
              <Text variant="small">
                {Number(l.qty).toLocaleString("vi-VN")} {l.uomCode} ×{" "}
                {money(l.listPrice)}
                {Number(l.lineDiscountPercent)
                  ? ` − ${Number(l.lineDiscountPercent)}%`
                  : ""}{" "}
                = {money(l.netAmount)}
              </Text>
            </View>
          ))}
        </Card>

        {!!q.approvals?.length && (
          <>
            <SectionTitle>Lịch sử duyệt</SectionTitle>
            <Card style={{ gap: 6 }}>
              {q.approvals.map((a) => (
                <Text key={a.id} variant="small">
                  {dmyhm(a.actedAt)} · {ACTION[a.action] ?? a.action} ·{" "}
                  {a.actorName}
                  {a.comment ? ` · ${a.comment}` : ""}
                </Text>
              ))}
            </Card>
          </>
        )}
      </ScrollView>

      <Sheet
        visible={sheet === "return"}
        title="Trả lại báo giá"
        onClose={() => setSheet(null)}
      >
        <Field
          label="Lý do"
          required
          value={comment}
          onChangeText={setComment}
          multiline
        />
        <Button
          title="Trả lại"
          kind="danger"
          disabled={!comment.trim()}
          onPress={() =>
            void run("return", { comment }).then(() => setSheet(null))
          }
        />
      </Sheet>
      <Sheet
        visible={sheet === "order"}
        title="Lập đơn hàng"
        onClose={() => setSheet(null)}
      >
        <Select
          label="Điều khoản thanh toán"
          value={termId}
          onChange={setTermId}
          options={terms.data ?? []}
        />
        <Button
          title="Lập đơn"
          loading={act.isPending}
          onPress={() =>
            void run("order", { paymentTermId: termId }, true).then(
              (r: any) => {
                setSheet(null);
                if (r?.data?.id) router.replace(`/order/${r.data.id}`);
              },
            )
          }
        />
      </Sheet>
    </>
  );
}
