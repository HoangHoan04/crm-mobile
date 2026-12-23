import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Button, Card, Field, Select, Text } from "@/components/ui";
import { colors } from "@/constants/theme";
import {
  useCreateQuotation,
  usePreview,
  useProducts,
  useQuotationAction,
  type QuotationBody,
} from "@/hooks/sales";
import type { DocLineInput } from "@/types/crm";
import { addDays, money, ymd } from "@/utils/format";

const LEVEL = [
  "Tự quyết",
  "Trưởng nhóm duyệt",
  "Giám đốc kinh doanh duyệt",
  "Giám đốc duyệt",
];

function useDebounced<T>(v: T, ms = 500) {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

/** Báo giá nhanh từ cơ hội: chọn hàng, số lượng, chiết khấu; giá lấy theo bảng giá. */
export default function NewQuotationScreen() {
  const { opportunityId, customerId } = useLocalSearchParams<{
    opportunityId?: string;
    customerId?: string;
  }>();
  const products = useProducts();
  const [lines, setLines] = useState<DocLineInput[]>([
    { productId: "", qty: 1 },
  ]);
  const [orderDiscount, setOrderDiscount] = useState("");
  const [days, setDays] = useState("15");
  const body: QuotationBody = useMemo(
    () => ({
      opportunityId: opportunityId || undefined,
      customerId: customerId || undefined,
      validUntil: ymd(addDays(Number(days) || 15)),
      orderDiscountPercent: orderDiscount ? Number(orderDiscount) : undefined,
      lines: lines.filter((l) => l.productId),
    }),
    [opportunityId, customerId, days, orderDiscount, lines],
  );
  const preview = usePreview(useDebounced(body));
  const act = useQuotationAction();
  const create = useCreateQuotation(async (id) => {
    try {
      await act.run({ id, action: "submit" });
    } finally {
      router.replace(`/quotation/${id}`);
    }
  });
  const set = (i: number, patch: Partial<DocLineInput>) =>
    setLines((a) => a.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const pv = preview.data;

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 12 }}
      keyboardShouldPersistTaps="handled"
    >
      {lines.map((l, i) => (
        <Card key={i} style={{ gap: 10 }}>
          <Select
            label={`Hàng ${i + 1}`}
            required
            value={l.productId}
            onChange={(v) => set(i, { productId: v ?? "" })}
            options={(products.data ?? []).map((p) => ({
              label: p.label,
              value: p.value,
            }))}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Field
                label="Số lượng"
                keyboardType="decimal-pad"
                value={String(l.qty || "")}
                onChangeText={(t) =>
                  set(i, { qty: Number(t.replace(",", ".")) || 0 })
                }
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="CK dòng %"
                keyboardType="decimal-pad"
                value={
                  l.lineDiscountPercent != null
                    ? String(l.lineDiscountPercent)
                    : ""
                }
                onChangeText={(t) =>
                  set(i, {
                    lineDiscountPercent: t
                      ? Number(t.replace(",", "."))
                      : undefined,
                  })
                }
              />
            </View>
          </View>
          {pv?.lines?.[i] && (
            <Text variant="small">
              Giá {money(pv.lines[i].listPrice)} → thành tiền{" "}
              {money(pv.lines[i].netAmount)}
              {pv.lines[i].belowFloor ? "  ⚠ dưới giá sàn" : ""}
            </Text>
          )}
          {lines.length > 1 && (
            <Pressable
              onPress={() => setLines((a) => a.filter((_, idx) => idx !== i))}
            >
              <Text style={{ color: colors.danger }}>Xóa dòng</Text>
            </Pressable>
          )}
        </Card>
      ))}
      <Button
        title="+ Thêm hàng"
        kind="outline"
        onPress={() => setLines((a) => [...a, { productId: "", qty: 1 }])}
      />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field
            label="CK toàn đơn %"
            keyboardType="decimal-pad"
            value={orderDiscount}
            onChangeText={setOrderDiscount}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="Hiệu lực (ngày)"
            keyboardType="number-pad"
            value={days}
            onChangeText={setDays}
          />
        </View>
      </View>
      {preview.error && (
        <Text style={{ color: colors.danger }}>
          {(preview.error as Error).message}
        </Text>
      )}
      {pv && (
        <Card style={{ gap: 4 }}>
          <Row k="Tổng tiền hàng" v={money(pv.grossAmount)} />
          <Row
            k="Chiết khấu"
            v={`−${money(pv.lineDiscountAmount + pv.orderDiscountAmount)} (${pv.totalDiscountPercent}%)`}
          />
          <Row k="Thuế" v={money(pv.taxAmount)} />
          <Row k="Tổng thanh toán" v={money(pv.grandTotal)} bold />
          <Text
            style={{
              color:
                pv.requiredApprovalLevel > 0 ? colors.warning : colors.success,
              fontWeight: "600",
              marginTop: 4,
            }}
          >
            {LEVEL[pv.requiredApprovalLevel] ??
              `Cần duyệt mức ${pv.requiredApprovalLevel}`}
          </Text>
        </Card>
      )}
      <Button
        title="Lưu và gửi duyệt"
        disabled={!pv}
        loading={create.isPending || act.isPending}
        onPress={() => void create.run(body).catch(() => {})}
      />
    </ScrollView>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text variant="muted">{k}</Text>
      <Text
        style={{ fontWeight: bold ? "700" : "500", fontSize: bold ? 16 : 14 }}
      >
        {v}
      </Text>
    </View>
  );
}
