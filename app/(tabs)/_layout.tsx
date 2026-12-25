import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, Text, type ColorValue, View } from "react-native";
import { colors } from "@/constants/theme";
import { useUnreadCount } from "@/hooks/notifications";

type IconName = ComponentProps<typeof Ionicons>["name"];
const icon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color} size={size} />
  );

function Bell() {
  const { data: n = 0 } = useUnreadCount();
  return (
    <Pressable
      accessibilityLabel={n ? `Thông báo, ${n} chưa đọc` : "Thông báo"}
      onPress={() => router.push("/notifications")}
      style={{ paddingHorizontal: 8 }}
    >
      <Ionicons name="notifications-outline" size={24} color={colors.primary} />
      {n > 0 && (
        <View
          style={{
            position: "absolute",
            right: 2,
            top: -4,
            minWidth: 16,
            paddingHorizontal: 4,
            borderRadius: 8,
            backgroundColor: colors.danger,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 11, textAlign: "center" }}>
            {n > 99 ? "99+" : n}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerTitleStyle: { color: colors.text },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Hôm nay",
          tabBarIcon: icon("today-outline"),
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Bell />
              <Pressable
                accessibilityLabel="Tài khoản"
                onPress={() => router.push("/account")}
                style={{ paddingHorizontal: 16 }}
              >
                <Ionicons
                  name="person-circle-outline"
                  size={26}
                  color={colors.primary}
                />
              </Pressable>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="leads"
        options={{ title: "Tiềm năng", tabBarIcon: icon("person-add-outline") }}
      />
      <Tabs.Screen
        name="opportunities"
        options={{ title: "Cơ hội", tabBarIcon: icon("trending-up-outline") }}
      />
      <Tabs.Screen
        name="sales"
        options={{
          title: "Báo giá & đơn",
          tabBarIcon: icon("document-text-outline"),
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{ title: "Khách hàng", tabBarIcon: icon("business-outline") }}
      />
    </Tabs>
  );
}
