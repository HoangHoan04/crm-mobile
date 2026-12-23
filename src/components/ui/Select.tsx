import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius } from "@/constants/theme";
import type { Option } from "@/types/crm";

/** Ô chọn mở danh sách toàn màn hình, có tìm kiếm. */
export function Select({
  label,
  value,
  options,
  onChange,
  placeholder = "Chọn",
  required,
  error,
  onSearch,
}: {
  label: string;
  value?: string;
  options: Option[];
  onChange: (v: string | undefined) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  onSearch?: (keyword: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const selected = options.find((o) => o.value === value);
  const shown = useMemo(
    () =>
      onSearch || !q
        ? options
        : options.filter((o) =>
            o.label.toLowerCase().includes(q.toLowerCase()),
          ),
    [options, q, onSearch],
  );

  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>
        {label}
        {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
      </Text>
      <Pressable
        onPress={() => setOpen(true)}
        style={{
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          borderRadius: radius.md,
          paddingHorizontal: 12,
          paddingVertical: 12,
          backgroundColor: "#fff",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 15,
            color: selected ? colors.text : "#94A3B8",
            flex: 1,
          }}
          numberOfLines={1}
        >
          {selected?.label ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>
      {error ? (
        <Text style={{ color: colors.danger, fontSize: 12 }}>{error}</Text>
      ) : null}
      <Modal
        visible={open}
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 12,
              gap: 8,
            }}
          >
            <Pressable onPress={() => setOpen(false)} hitSlop={10}>
              <Ionicons name="close" size={26} color={colors.text} />
            </Pressable>
            <Text style={{ fontSize: 17, fontWeight: "700", flex: 1 }}>
              {label}
            </Text>
            {value && !required ? (
              <Pressable
                onPress={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
              >
                <Text style={{ color: colors.danger }}>Bỏ chọn</Text>
              </Pressable>
            ) : null}
          </View>
          <TextInput
            value={q}
            onChangeText={(t) => {
              setQ(t);
              onSearch?.(t);
            }}
            placeholder="Tìm kiếm"
            style={{
              marginHorizontal: 12,
              marginBottom: 8,
              backgroundColor: "#fff",
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 10,
            }}
          />
          <FlatList
            data={shown}
            keyExtractor={(o) => o.value}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item.value);
                  setOpen(false);
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  backgroundColor: "#fff",
                }}
              >
                <Text style={{ fontSize: 15, flex: 1 }}>{item.label}</Text>
                {item.value === value && (
                  <Ionicons name="checkmark" size={20} color={colors.primary} />
                )}
              </Pressable>
            )}
            ListEmptyComponent={
              <Text
                style={{
                  textAlign: "center",
                  color: colors.muted,
                  padding: 24,
                }}
              >
                Không có lựa chọn
              </Text>
            }
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
