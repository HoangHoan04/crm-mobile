import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, type ColorValue } from "react-native";
import { colors } from "@/constants/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];
const icon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color} size={size} />
  );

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
