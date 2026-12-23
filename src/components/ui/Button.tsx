import { ActivityIndicator, Pressable, Text } from "react-native";
import { colors, radius } from "@/constants/theme";

type Kind = "primary" | "outline" | "danger" | "ghost" | "success";
const kinds: Record<Kind, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, fg: "#fff", border: colors.primary },
  success: { bg: colors.success, fg: "#fff", border: colors.success },
  outline: { bg: "#fff", fg: colors.text, border: colors.border },
  danger: {
    bg: colors.dangerSoft,
    fg: colors.danger,
    border: colors.dangerSoft,
  },
  ghost: { bg: "transparent", fg: colors.primary, border: "transparent" },
};

export function Button({
  title,
  onPress,
  kind = "primary",
  loading,
  disabled,
  small,
  flex,
}: {
  title: string;
  onPress?: () => void;
  kind?: Kind;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  flex?: boolean;
}) {
  const k = kinds[kind];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: k.bg,
        borderColor: k.border,
        borderWidth: 1,
        borderRadius: radius.md,
        paddingVertical: small ? 8 : 12,
        paddingHorizontal: small ? 12 : 16,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
        opacity: disabled ? 0.5 : pressed ? 0.75 : 1,
        flex: flex ? 1 : undefined,
      })}
    >
      {loading && <ActivityIndicator color={k.fg} size="small" />}
      <Text
        style={{ color: k.fg, fontWeight: "600", fontSize: small ? 13 : 15 }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
