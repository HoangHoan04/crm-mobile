import { useState } from "react";
import { View } from "react-native";
import {
  Badge,
  Button,
  Card,
  Chips,
  EnumBadge,
  Field,
  SectionTitle,
  Sheet,
  Text,
} from "@/components/ui";
import { INVOICE_STATUS, RFM_SEGMENT } from "@/constants/enums";
import { colors } from "@/constants/theme";
import {
  useAddCollectionNote,
  useCollectionNotes,
  useLoyalty,
  useOpenInvoices,
  useRfm,
} from "@/hooks/field";
import { addDays, dmy, money, ymd } from "@/utils/format";

const NOTE_TYPES = [
  { value: "call", label: "Gọi điện" },
  { value: "meeting", label: "Gặp trực tiếp" },
  { value: "reminder", label: "Đã nhắc" },
];

/**
 * Công nợ, điểm và nhóm khách khi đi gặp khách. Nhân viên kinh doanh ghi lời hẹn trả;
 * phiếu thu do kế toán ghi khi tiền về (tách người thu và người ghi sổ).
 */
export function ReceivableSection({ customerId }: { customerId: string }) {
  const inv = useOpenInvoices(customerId);
  const notes = useCollectionNotes(customerId);
  const loyalty = useLoyalty(customerId);
  const rfm = useRfm(customerId);
  const add = useAddCollectionNote(customerId);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("call");
  const [note, setNote] = useState("");
  const [days, setDays] = useState("7");
  const [amount, setAmount] = useState("");
  if (inv.isError && loyalty.isError) return null;
  const rows = inv.data?.data ?? [];
  const owed = rows.reduce((s, i) => s + Number(i.outstanding), 0);
  const overdue = rows.filter((i) => i.daysOverdue > 0);
  return (
    <>
      <SectionTitle
        right={
          <Text
            style={{ color: colors.primary, fontWeight: "600" }}
            onPress={() => setOpen(true)}
          >
            + Ghi hẹn trả
          </Text>
        }
      >
        Công nợ & điểm
      </SectionTitle>
      <Card style={{ gap: 6 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text>Còn phải thu</Text>
          <Text
            style={{
              fontWeight: "700",
              color: owed ? colors.danger : colors.text,
            }}
          >
            {money(owed)}
          </Text>
        </View>
        {overdue.length > 0 && (
          <Text variant="small" style={{ color: colors.danger }}>
            {overdue.length} hóa đơn quá hạn, lâu nhất{" "}
            {Math.max(...overdue.map((i) => i.daysOverdue))} ngày
          </Text>
        )}
        {loyalty.data && (
          <Text variant="small">
            Điểm:{" "}
            <Text style={{ fontWeight: "700" }}>
              {loyalty.data.points.toLocaleString("vi-VN")}
            </Text>{" "}
            (= {money(loyalty.data.value)})
            {loyalty.data.expiringWithinMonth
              ? ` · ${loyalty.data.expiringWithinMonth} điểm sắp hết hạn`
              : ""}
          </Text>
        )}
        {rfm.data && (
          <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
            <EnumBadge items={RFM_SEGMENT} code={rfm.data.segment} />
            <Text variant="small">
              mua gần nhất {rfm.data.recencyDays} ngày trước
              {rfm.data.overdueRhythm ? " · quá nhịp mua" : ""}
            </Text>
          </View>
        )}
      </Card>
      {rows.map((i) => (
        <Card
          key={i.id}
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "600" }}>
              {i.code}
              {i.invoiceNo ? ` · số ${i.invoiceNo}` : ""}
            </Text>
            <Text
              variant="small"
              style={{
                color: i.daysOverdue > 0 ? colors.danger : colors.muted,
              }}
            >
              Hạn {dmy(i.dueDate)}
              {i.daysOverdue > 0 ? ` · quá ${i.daysOverdue} ngày` : ""}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end", gap: 2 }}>
            <Text style={{ fontWeight: "700" }}>{money(i.outstanding)}</Text>
            <EnumBadge items={INVOICE_STATUS} code={i.status} />
          </View>
        </Card>
      ))}
      {(notes.data ?? []).slice(0, 3).map((n) => (
        <Text key={n.id} variant="small">
          {dmy(n.createdDate)} · {n.authorName ?? "Hệ thống"}: {n.note}
          {n.promiseDate
            ? ` — hẹn ${dmy(n.promiseDate)}${n.promiseAmount ? ` ${money(n.promiseAmount)}` : ""}`
            : ""}
        </Text>
      ))}
      <Sheet
        visible={open}
        title="Ghi lời hẹn trả nợ"
        onClose={() => setOpen(false)}
      >
        <Chips
          items={NOTE_TYPES}
          value={type}
          onChange={(v) => setType(v || "call")}
        />
        <Field
          label="Nội dung"
          required
          multiline
          value={note}
          onChangeText={setNote}
        />
        <Text variant="label">Khách hẹn trả</Text>
        <Chips
          items={[
            { value: "", label: "Không hẹn" },
            { value: "3", label: "3 ngày" },
            { value: "7", label: "1 tuần" },
            { value: "15", label: "15 ngày" },
          ]}
          value={days}
          onChange={(v) => setDays(v)}
        />
        {days !== "" && (
          <Field
            label="Số tiền hẹn"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        )}
        <Badge
          text="Tiền khách chuyển sẽ do kế toán ghi phiếu thu"
          tone="info"
        />
        <Button
          title="Ghi"
          loading={add.isPending}
          disabled={!note.trim()}
          onPress={() =>
            void add
              .run({
                noteType: type,
                note: note.trim(),
                promiseDate: days ? ymd(addDays(Number(days))) : undefined,
                promiseAmount: days && amount ? Number(amount) : undefined,
              })
              .then(() => {
                setNote("");
                setOpen(false);
              })
              .catch(() => {})
          }
        />
      </Sheet>
    </>
  );
}
