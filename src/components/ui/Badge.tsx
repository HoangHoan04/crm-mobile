import { Text, View } from "react-native";
import type { EnumItem, Tone } from "@/constants/enums";
import { colors } from "@/constants/theme";

const tones: Record<Tone, [string, string]> = {
  info: [colors.infoSoft, colors.info],
  success: [colors.successSoft, colors.success],
  warning: [colors.warningSoft, colors.warning],
  danger: [colors.dangerSoft, colors.danger],
  muted: ["#F1F5F9", colors.muted],
  violet: [colors.violetSoft, colors.violet],
};

export function Badge({ text, tone = "muted" }: { text: string; tone?: Tone }) {
  const [bg, fg] = tones[tone];
  return (
    <View
      style={{
        backgroundColor: bg,
        borderRadius: 999,
        paddingHorizontal: 8,
        paddingVertical: 2,
        alignSelf: "flex-start",
      }}
    >
      <Text style={{ color: fg, fontSize: 12, fontWeight: "600" }}>{text}</Text>
    </View>
  );
}

export function EnumBadge({
  items,
  code,
}: {
  items: Record<string, EnumItem>;
  code?: string | null;
}) {
  if (!code) return null;
  const it = items[code];
  return <Badge text={it?.name ?? code} tone={it?.tone ?? "muted"} />;
}
