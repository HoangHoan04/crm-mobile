import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Button, Card, Field, Select, Text } from "@/components/ui";
import { colors } from "@/constants/theme";
import {
  useCreateDistOrder,
  useDistributorOptions,
  useOutletOptions,
} from "@/hooks/channel";
import { useProducts } from "@/hooks/sales";
import { money } from "@/utils/format";

type Line = { productId: string; qty: string; unitPrice: string };

/** Nhân viên đi tuyến lấy đơn tại điểm bán cho nhà phân phối giao (sell-out). */
export default function NewDistOrderScreen() {
  const dists = useDistributorOptions();
  const [distributorId, setDist] = useState<string>();
  const outlets = useOutletOptions(distributorId);
  const params = useLocalSearchParams<{ outletId?: string }>();
  const [outletId, setOutlet] = useState<string | undefined>(params.outletId);
  const products = useProducts();
  const [lines, setLines] = useState<Line[]>([
    { productId: "", qty: "", unitPrice: "" },
  ]);
  const [note, setNote] = useState("");
  const create = useCreateDistOrder((id) =>
    router.replace(`/dist-order/${id}`),
  );
  const set = (i: number, p: Partial<Line>) =>
    setLines((a) => a.map((l, j) => (j === i ? { ...l, ...p } : l)));
  const total = lines.reduce(
    (s, l) => s + Number(l.qty || 0) * Number(l.unitPrice || 0),
    0,
  );
  const ok =
    distributorId &&
    outletId &&
    lines.every((l) => l.productId && Number(l.qty) > 0);

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 12 }}
      keyboardShouldPersistTaps="handled"
    >
      <Select
        label="Nhà phân phối"
        required
        value={distributorId}
        options={dists.data ?? []}
        onChange={(v) => {
          setDist(v);
          setOutlet(undefined);
        }}
      />
      <Select
        label="Điểm bán"
        required
        value={outletId}
        options={outlets.data ?? []}
        onChange={setOutlet}
        placeholder={
          distributorId ? "Chọn điểm bán" : "Chọn nhà phân phối trước"
        }
      />
      {distributorId && outlets.data && !outlets.data.length && (
        <Text style={{ color: colors.warning }}>
          Nhà phân phối này chưa có điểm bán.
        </Text>
      )}
      {lines.map((l, i) => (
        <Card key={i} style={{ gap: 10 }}>
          <Select
            label={`Hàng ${i + 1}`}
            required
            value={l.productId}
            options={(products.data ?? []).map((p) => ({
              label: p.label,
              value: p.value,
            }))}
            onChange={(v) => set(i, { productId: v ?? "" })}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Field
                label="Số lượng"
                keyboardType="decimal-pad"
                value={l.qty}
                onChangeText={(t) => set(i, { qty: t.replace(",", ".") })}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="Giá NPP bán"
                keyboardType="number-pad"
                value={l.unitPrice}
                onChangeText={(t) =>
                  set(i, { unitPrice: t.replace(/\D/g, "") })
                }
              />
            </View>
          </View>
          {lines.length > 1 && (
            <Button
              small
              kind="ghost"
              title="Bỏ dòng này"
              onPress={() => setLines((a) => a.filter((_, j) => j !== i))}
            />
          )}
        </Card>
      ))}
      <Button
        kind="outline"
        title="+ Thêm hàng"
        onPress={() =>
          setLines((a) => [...a, { productId: "", qty: "", unitPrice: "" }])
        }
      />
      <Field label="Ghi chú" value={note} onChangeText={setNote} />
      <Card>
        <Text style={{ fontWeight: "700" }}>Giá trị đơn: {money(total)}</Text>
        <Text variant="small">
          Đơn của nhà phân phối, không tính vào doanh thu công ty.
        </Text>
      </Card>
      <Button
        title="Lưu đơn"
        disabled={!ok}
        loading={create.isPending}
        onPress={() =>
          void create
            .run({
              distributorId: distributorId!,
              outletId: outletId!,
              note: note || undefined,
              lines: lines.map((l) => ({
                productId: l.productId,
                qty: Number(l.qty),
                unitPrice: Number(l.unitPrice || 0),
              })),
            })
            .catch(() => {})
        }
      />
    </ScrollView>
  );
}
