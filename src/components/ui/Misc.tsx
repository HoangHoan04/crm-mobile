import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { colors } from "@/constants/theme";

export function InfoRow({
  label,
  value,
}: {
  label: string;
  value?: ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 8,
        gap: 12,
      }}
    >
      <Text style={{ color: colors.muted, fontSize: 14 }}>{label}</Text>
      <Text
        style={{
          color: colors.text,
          fontSize: 14,
          fontWeight: "600",
          flexShrink: 1,
          textAlign: "right",
        }}
      >
        {value ?? "—"}
      </Text>
    </View>
  );
}

export function Empty({
  text,
  icon = "file-tray-outline",
}: {
  text: string;
  icon?: ComponentProps<typeof Ionicons>["name"];
}) {
  return (
    <View style={{ alignItems: "center", padding: 40, gap: 8 }}>
      <Ionicons name={icon} size={40} color="#CBD5E1" />
      <Text style={{ color: colors.muted }}>{text}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
      }}
    >
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

export function Chips<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { label: string; value: T | "" }[];
  value: T | "";
  onChange: (v: T | "") => void;
}) {
  // Bọc View để thanh cuộn ngang không giãn theo chiều dọc khi nằm trong cột flex.
  return (
    <View style={{ flexGrow: 0 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 8,
        }}
      >
        {items.map((it) => {
          const active = it.value === value;
          return (
            <Pressable
              key={it.value || "all"}
              onPress={() => onChange(it.value)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
                backgroundColor: active ? colors.primarySoft : "#fff",
              }}
            >
              <Text
                style={{
                  color: active ? colors.primary : colors.text,
                  fontWeight: active ? "700" : "500",
                  fontSize: 13,
                }}
              >
                {it.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function Fab({
  onPress,
  icon = "add",
}: {
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>["name"];
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Thêm mới"
      onPress={onPress}
      style={({ pressed }) => ({
        position: "absolute",
        right: 20,
        bottom: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.8 : 1,
        elevation: 4,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      })}
    >
      <Ionicons name={icon} size={28} color="#fff" />
    </Pressable>
  );
}

export function SectionTitle({
  children,
  right,
}: {
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 8,
      }}
    >
      <Text style={{ fontSize: 15, fontWeight: "700", color: colors.text }}>
        {children}
      </Text>
      {right}
    </View>
  );
}
