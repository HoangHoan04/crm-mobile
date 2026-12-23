import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, TextInput, View } from "react-native";
import {
  Card,
  Chips,
  Empty,
  EnumBadge,
  Fab,
  Loading,
  Text,
} from "@/components/ui";
import { LEAD_RATING, LEAD_STATUS } from "@/constants/enums";
import { colors, radius } from "@/constants/theme";
import { useLeadList } from "@/hooks/leads";
import { useAuth } from "@/store/auth";
import { isOverdue, money } from "@/utils/format";

const STATUS = [
  { label: "Tất cả", value: "" as const },
  { label: "Quá hạn", value: "overdue" as const },
  ...Object.values(LEAD_STATUS).map((s) => ({ label: s.name, value: s.code })),
];

export default function LeadsScreen() {
  const params = useLocalSearchParams<{ status?: string; overdue?: string }>();
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [status, setStatus] = useState<string>(
    params.overdue ? "overdue" : (params.status ?? ""),
  );
  const [keyword, setKeyword] = useState("");
  const where = {
    ownerEmployeeId: me,
    keyword: keyword || undefined,
    status: status && status !== "overdue" ? status : undefined,
    overdueFirstContact: status === "overdue" ? true : undefined,
  };
  const q = useLeadList(where);
  const rows = q.data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        placeholder="Tìm tên, công ty, số điện thoại"
        value={keyword}
        onChangeText={setKeyword}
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
          items={STATUS}
          value={status as any}
          onChange={(v) => setStatus(v)}
        />
      </View>
      {q.isLoading ? (
        <Loading />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(l) => l.id}
          contentContainerStyle={{
            padding: 16,
            paddingTop: 4,
            gap: 10,
            paddingBottom: 100,
          }}
          refreshControl={
            <RefreshControl
              refreshing={q.isRefetching}
              onRefresh={() => q.refetch()}
            />
          }
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          ListEmptyComponent={<Empty text="Không có tiềm năng" />}
          renderItem={({ item: l }) => (
            <Card
              onPress={() => router.push(`/lead/${l.id}`)}
              style={{ gap: 6 }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text style={{ fontWeight: "700", flex: 1 }} numberOfLines={1}>
                  {l.fullName}
                </Text>
                <EnumBadge items={LEAD_STATUS} code={l.status} />
              </View>
              <Text variant="muted" numberOfLines={1}>
                {l.companyName ?? "Cá nhân"} · {l.phone ?? "—"}
              </Text>
              <View
                style={{ flexDirection: "row", gap: 8, alignItems: "center" }}
              >
                <EnumBadge items={LEAD_RATING} code={l.rating} />
                {isOverdue(l.firstContactDueAt, l.firstContactedAt) &&
                  !["converted", "disqualified"].includes(l.status) && (
                    <Text
                      style={{
                        color: colors.danger,
                        fontSize: 12,
                        fontWeight: "700",
                      }}
                    >
                      Quá hạn liên hệ
                    </Text>
                  )}
                <Text variant="small" style={{ marginLeft: "auto" }}>
                  {money(l.expectedAmount)}
                </Text>
              </View>
            </Card>
          )}
        />
      )}
      <Fab onPress={() => router.push("/lead/new")} />
    </View>
  );
}
