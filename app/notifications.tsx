import { router, Stack } from "expo-router";
import { FlatList, RefreshControl, View } from "react-native";
import { Button, Card, Empty, Loading, Text } from "@/components/ui";
import { colors } from "@/constants/theme";
import { noticeHref, useMarkRead, useNotices } from "@/hooks/notifications";
import { dmyhm } from "@/utils/format";

export default function NotificationsScreen() {
  const q = useNotices();
  const read = useMarkRead();
  const rows = q.data?.pages.flatMap((p) => p.data) ?? [];
  if (q.isLoading) return <Loading />;
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            rows.some((r) => !r.readAt) ? (
              <Button
                small
                kind="ghost"
                title="Đọc hết"
                loading={read.isPending}
                onPress={() => read.mutate(undefined)}
              />
            ) : null,
        }}
      />
      <FlatList
        data={rows}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        refreshControl={
          <RefreshControl
            refreshing={q.isRefetching}
            onRefresh={() => void q.refetch()}
          />
        }
        onEndReached={() => q.hasNextPage && void q.fetchNextPage()}
        ListEmptyComponent={
          <Empty
            text={
              q.isError ? "Không tải được thông báo" : "Chưa có thông báo nào"
            }
            icon="notifications-outline"
          />
        }
        renderItem={({ item: n }) => (
          <Card
            style={{
              gap: 4,
              backgroundColor: n.readAt ? colors.card : colors.primarySoft,
            }}
            onPress={() => {
              if (!n.readAt) read.mutate(n.id);
              const to = noticeHref(n);
              if (to) router.push(to);
            }}
          >
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Text style={{ flex: 1, fontWeight: n.readAt ? "500" : "700" }}>
                {n.title}
              </Text>
            </View>
            {n.body ? <Text variant="muted">{n.body}</Text> : null}
            <Text variant="small">{dmyhm(n.createdDate)}</Text>
          </Card>
        )}
      />
    </>
  );
}
