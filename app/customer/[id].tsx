import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import {
  Badge,
  Button,
  Card,
  EnumBadge,
  Field,
  InfoRow,
  Loading,
  SectionTitle,
  Sheet,
  Text,
} from "@/components/ui";
import { CUSTOMER_TYPE, OPPORTUNITY_STATUS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useAddContact, useCustomer } from "@/hooks/customers";
import { useOpportunities } from "@/hooks/opportunities";
import { useTicketList } from "@/hooks/tickets";
import { TicketCard } from "@/components/TicketCard";
import { ConsentSection } from "@/components/ConsentSection";
import { ReceivableSection } from "@/components/ReceivableSection";
import { dmy, money } from "@/utils/format";

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: c, isLoading, refetch, isRefetching } = useCustomer(id);
  const opps = useOpportunities({ customerId: id }, 50);
  const tickets = useTicketList({ customerId: id });
  const add = useAddContact(id);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    jobTitle: "",
    phone: "",
    email: "",
  });

  if (isLoading || !c) return <Loading />;
  const set = (k: keyof typeof form) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <Stack.Screen options={{ title: c.code }} />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
              void opps.refetch();
              void tickets.refetch();
            }}
          />
        }
      >
        <Card style={{ gap: 6 }}>
          <Text variant="title">{c.name}</Text>
          <EnumBadge items={CUSTOMER_TYPE} code={c.customerType} />
          <InfoRow label="Mã số thuế" value={c.taxCode} />
          <InfoRow label="Điện thoại" value={c.phone} />
          <InfoRow label="Email" value={c.email} />
          <InfoRow label="Phụ trách" value={c.ownerEmployee?.fullName} />
          {c.address ? <InfoRow label="Địa chỉ" value={c.address} /> : null}
        </Card>

        <SectionTitle
          right={
            <Text
              style={{ color: colors.primary, fontWeight: "600" }}
              onPress={() => {
                setForm({ fullName: "", jobTitle: "", phone: "", email: "" });
                setOpen(true);
              }}
            >
              + Thêm
            </Text>
          }
        >
          Người liên hệ
        </SectionTitle>
        {(c.contacts ?? []).map((ct) => (
          <Card key={ct.id} style={{ gap: 4 }}>
            <View
              style={{ flexDirection: "row", gap: 8, alignItems: "center" }}
            >
              <Text style={{ fontWeight: "700", flex: 1 }}>{ct.fullName}</Text>
              {ct.isPrimary && <Badge text="Liên hệ chính" tone="warning" />}
            </View>
            {ct.jobTitle ? <Text variant="muted">{ct.jobTitle}</Text> : null}
            <View style={{ flexDirection: "row", gap: 16 }}>
              {ct.phone ? (
                <Pressable
                  onPress={() => void Linking.openURL(`tel:${ct.phone}`)}
                >
                  <Text style={{ color: colors.primary }}>{ct.phone}</Text>
                </Pressable>
              ) : null}
              {ct.email ? (
                <Pressable
                  onPress={() => void Linking.openURL(`mailto:${ct.email}`)}
                >
                  <Text style={{ color: colors.primary }}>{ct.email}</Text>
                </Pressable>
              ) : null}
            </View>
          </Card>
        ))}

        <SectionTitle>Cơ hội ({opps.data?.total ?? 0})</SectionTitle>
        {(opps.data?.data ?? []).map((o) => (
          <Card
            key={o.id}
            onPress={() => router.push(`/opportunity/${o.id}`)}
            style={{ gap: 4 }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Text style={{ fontWeight: "700", flex: 1 }}>{o.name}</Text>
              <EnumBadge items={OPPORTUNITY_STATUS} code={o.status} />
            </View>
            <Text variant="small">
              {o.salesStage?.name} · {money(o.amount)} · chốt{" "}
              {dmy(o.expectedCloseDate)}
            </Text>
          </Card>
        ))}

        <ReceivableSection customerId={c.id} />

        <ConsentSection subjectType="customer" subjectId={c.id} />

        <SectionTitle
          right={
            <Text
              style={{ color: colors.primary, fontWeight: "600" }}
              onPress={() =>
                router.push({
                  pathname: "/ticket/new",
                  params: { customerId: c.id, customerName: c.name },
                })
              }
            >
              + Phiếu
            </Text>
          }
        >
          Chăm sóc ({tickets.data?.pages[0]?.total ?? 0})
        </SectionTitle>
        {(tickets.data?.pages[0]?.data ?? []).slice(0, 10).map((t) => (
          <TicketCard key={t.id} t={t} />
        ))}
      </ScrollView>

      <Sheet
        visible={open}
        title="Thêm người liên hệ"
        onClose={() => setOpen(false)}
      >
        <Field
          label="Họ tên"
          required
          value={form.fullName}
          onChangeText={set("fullName")}
        />
        <Field
          label="Chức danh"
          value={form.jobTitle}
          onChangeText={set("jobTitle")}
        />
        <Field
          label="Điện thoại"
          keyboardType="phone-pad"
          value={form.phone}
          onChangeText={set("phone")}
        />
        <Field
          label="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={set("email")}
        />
        <Button
          title="Lưu"
          disabled={!form.fullName.trim()}
          loading={add.isPending}
          onPress={() =>
            void add
              .run(
                Object.fromEntries(
                  Object.entries(form).filter(([, v]) => v.trim()),
                ) as { fullName: string },
              )
              .then(() => setOpen(false))
              .catch(() => {})
          }
        />
      </Sheet>
    </>
  );
}
