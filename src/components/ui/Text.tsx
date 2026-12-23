import { Text as RNText, type TextProps } from "react-native";
import { colors } from "@/constants/theme";

type Variant = "title" | "h2" | "body" | "muted" | "small" | "label";
const styles: Record<Variant, object> = {
  title: { fontSize: 22, fontWeight: "700", color: colors.text },
  h2: { fontSize: 16, fontWeight: "700", color: colors.text },
  body: { fontSize: 15, color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  small: { fontSize: 12, color: colors.muted },
  label: { fontSize: 13, fontWeight: "600", color: colors.muted },
};

export function Text({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: Variant }) {
  return <RNText {...props} style={[styles[variant], style]} />;
}
