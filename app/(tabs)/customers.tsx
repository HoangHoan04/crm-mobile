import { router } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, TextInput, View } from "react-native";
import { Card, Chips, Empty, EnumBadge, Loading, Text } from "@/components/ui";
import { CUSTOMER_TYPE } from "@/constants/enums";
import { colors, radius } from "@/constants/theme";
import { useCustomerList } from "@/hooks/customers";
import { useAuth } from "@/store/auth";

export default function CustomersScreen() {
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [scope, setScope] = useState<"mine" | "">("mine");
  const [name, setName] = useState("");
  const q = useCustomerList({
    name: name || undefined,
    ownerEmployeeId: scope === "mine" ? me : undefined,
  });
  const rows = q.data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        placeholder="Tìm tên khách hàng"
        value={name}
        onChangeText={setName}
        style={{
          margin: 16,
          marginBottom: 0,
          backgroundColor: "#fff",
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: 10,
        }}
      />
      <View>
        <Chips
          items={[
            { label: "Của tôi", value: "mine" as const },
            { label: "Tất cả", value: "" as const },
          ]}
          value={scope}
          onChange={setScope}
        />
      </View>
      {q.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 10 }}
          refreshControl={
            <RefreshControl
              refreshing={q.isRefetching}
              onRefresh={() => q.refetch()}
            />
          }
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          ListEmptyComponent={
            <Empty text="Không có khách hàng" icon="business-outline" />
          }
          renderItem={({ item: c }) => (
            <Card
              onPress={() => router.push(`/customer/${c.id}`)}
              style={{ gap: 4 }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text style={{ fontWeight: "700", flex: 1 }} numberOfLines={1}>
                  {c.name}
                </Text>
                <EnumBadge items={CUSTOMER_TYPE} code={c.customerType} />
              </View>
              <Text variant="muted">
                {c.code}
                {c.phone ? ` · ${c.phone}` : ""}
              </Text>
              <Text variant="small">
                Phụ trách: {c.ownerEmployee?.fullName ?? "—"}
              </Text>
            </Card>
          )}
        />
      )}
    </View>
  );
}
