import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Button, Card, Chips, Field, Select, Text } from "@/components/ui";
import {
  TICKET_CHANNEL,
  TICKET_PRIORITY,
  TICKET_TYPE,
} from "@/constants/enums";
import { useCustomerOptions } from "@/hooks/options";
import { useCreateTicket } from "@/hooks/tickets";
import { useAuth } from "@/store/auth";

const opts = (m: Record<string, { name: string }>) =>
  Object.entries(m).map(([value, v]) => ({ label: v.name, value }));

/** Tiếp nhận yêu cầu tại chỗ (khách gọi, gặp trực tiếp). Hạn SLA tính từ lúc tạo. */
export default function NewTicketScreen() {
  const params = useLocalSearchParams<{
    customerId?: string;
    customerName?: string;
  }>();
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [keyword, setKeyword] = useState("");
  const customers = useCustomerOptions(keyword);
  const [f, setF] = useState({
    customerId: params.customerId ?? "",
    ticketType: "question",
    channel: "phone",
    priority: "normal",
    subject: "",
    description: "",
    assignToMe: true,
  });
  const [err, setErr] = useState<Record<string, string>>({});
  const create = useCreateTicket((id) => router.replace(`/ticket/${id}`));
  const customerOptions = [
    ...(params.customerId && params.customerName
      ? [{ label: params.customerName, value: params.customerId }]
      : []),
    ...(customers.data ?? []).filter((c) => c.value !== params.customerId),
  ];

  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.customerId) e.customerId = "Chọn khách hàng";
    if (f.subject.trim().length < 5) e.subject = "Ghi tiêu đề ít nhất 5 ký tự";
    setErr(e);
    if (Object.keys(e).length) return;
    void create
      .run({
        customerId: f.customerId,
        ticketType: f.ticketType,
        channel: f.channel,
        priority: f.priority,
        subject: f.subject.trim(),
        description: f.description.trim() || undefined,
        assigneeEmployeeId: f.assignToMe ? me : undefined,
      })
      .catch(() => {});
  };

  return (
    <ScrollView
      contentContainerStyle={{ paddingVertical: 16, gap: 12 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ paddingHorizontal: 16 }}>
        <Select
          label="Khách hàng"
          required
          value={f.customerId}
          options={customerOptions}
          onSearch={setKeyword}
          onChange={(v) => setF({ ...f, customerId: v ?? "" })}
          error={err.customerId}
        />
      </View>
      <Text variant="label" style={{ paddingHorizontal: 16 }}>
        Loại
      </Text>
      <Chips
        items={opts(TICKET_TYPE)}
        value={f.ticketType}
        onChange={(v) => setF({ ...f, ticketType: v || "question" })}
      />
      <Text variant="label" style={{ paddingHorizontal: 16 }}>
        Mức ưu tiên
      </Text>
      <Chips
        items={opts(TICKET_PRIORITY)}
        value={f.priority}
        onChange={(v) => setF({ ...f, priority: v || "normal" })}
      />
      <Text variant="label" style={{ paddingHorizontal: 16 }}>
        Kênh
      </Text>
      <Chips
        items={opts(TICKET_CHANNEL)}
        value={f.channel}
        onChange={(v) => setF({ ...f, channel: v || "phone" })}
      />
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <Field
          label="Tiêu đề"
          required
          value={f.subject}
          onChangeText={(subject) => setF({ ...f, subject })}
          error={err.subject}
          placeholder="VD: Máy in kẹt giấy liên tục"
        />
        <Field
          label="Mô tả"
          multiline
          value={f.description}
          onChangeText={(description) => setF({ ...f, description })}
          placeholder="Khách mô tả thế nào, sê-ri, đơn hàng…"
        />
        {me && (
          <Card
            onPress={() => setF({ ...f, assignToMe: !f.assignToMe })}
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text>Tôi xử lý phiếu này</Text>
            <Text style={{ fontWeight: "700" }}>
              {f.assignToMe ? "Có" : "Không"}
            </Text>
          </Card>
        )}
        <Button title="Tạo phiếu" onPress={submit} loading={create.isPending} />
      </View>
    </ScrollView>
  );
}
