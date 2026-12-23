import { Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import type { DuplicateMatch } from "@/types/crm";

const SRC = {
  customer: "Khách hàng",
  contact: "Liên hệ",
  lead: "Tiềm năng",
} as const;
const BY = {
  phone: "điện thoại",
  email: "email",
  taxCode: "mã số thuế",
} as const;

export function DuplicateNotice({ items }: { items?: DuplicateMatch[] }) {
  if (!items?.length) return null;
  return (
    <View
      style={{
        backgroundColor: colors.warningSoft,
        borderRadius: radius.md,
        padding: 12,
        gap: 4,
        borderWidth: 1,
        borderColor: "#FDE68A",
      }}
    >
      <Text style={{ fontWeight: "700", color: colors.warning }}>
        Có thể trùng với hồ sơ đã có
      </Text>
      {items.map((d) => (
        <Text
          key={`${d.source}-${d.id}`}
          style={{ fontSize: 13, color: colors.text }}
        >
          • {SRC[d.source]} {d.code ?? ""} – {d.name} (trùng{" "}
          {d.matchedBy.map((b) => BY[b]).join(", ")})
        </Text>
      ))}
    </View>
  );
}
