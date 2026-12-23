import { useState } from "react";
import { View } from "react-native";
import {
  Badge,
  Button,
  Card,
  Chips,
  Field,
  SectionTitle,
  Sheet,
  Text,
} from "@/components/ui";
import { MSG_CHANNELS } from "@/constants/enums";
import { colors } from "@/constants/theme";
import { useConsentAction, useConsents } from "@/hooks/channel";
import { dmy } from "@/utils/format";

const SOURCES: [string, string][] = [
  ["in_store", "Gặp trực tiếp"],
  ["phone", "Qua điện thoại"],
  ["paper", "Ký giấy"],
];
const TEXT: Record<string, string> = {
  sms: "Tôi đồng ý nhận tin nhắn giới thiệu sản phẩm, khuyến mại qua SMS và có thể từ chối bất cứ lúc nào.",
  call: "Tôi đồng ý nhận cuộc gọi tư vấn, giới thiệu sản phẩm trong giờ hành chính.",
  email:
    "Tôi đồng ý nhận email giới thiệu sản phẩm, khuyến mại; mỗi email có đường dẫn hủy nhận.",
  zalo: "Tôi đồng ý nhận tin giới thiệu sản phẩm, khuyến mại qua Zalo.",
};

/**
 * Đồng ý nhận quảng cáo theo kênh. Nhân viên chỉ ghi khi khách chủ động đồng ý;
 * không có ô bật sẵn (QT-09, Luật 91/2025 Điều 9). Rút đồng ý dừng gửi ngay (QT-10).
 */
export function ConsentSection({
  subjectType,
  subjectId,
}: {
  subjectType: "customer" | "lead";
  subjectId: string;
}) {
  const { data } = useConsents(subjectType, subjectId);
  const act = useConsentAction(subjectType, subjectId);
  const [sheet, setSheet] = useState<{
    mode: "grant" | "revoke";
    channel: string;
  } | null>(null);
  const [source, setSource] = useState("in_store");
  const [text, setText] = useState("");
  const [evidence, setEvidence] = useState("");
  const marketing = (data ?? []).filter((c) => c.purpose === "marketing");
  const open = (mode: "grant" | "revoke", channel: string) => {
    setSource(mode === "grant" ? "in_store" : "phone");
    setText(TEXT[channel]);
    setEvidence("");
    setSheet({ mode, channel });
  };
  const ch = sheet ? MSG_CHANNELS.find(([c]) => c === sheet.channel)?.[1] : "";

  return (
    <>
      <SectionTitle>Đồng ý nhận quảng cáo</SectionTitle>
      <Card style={{ gap: 10 }}>
        {MSG_CHANNELS.map(([code, label]) => {
          const c = marketing.find((x) => x.channel === code);
          const granted = c?.status === "granted";
          return (
            <View
              key={code}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600" }}>{label}</Text>
                <Text variant="small">
                  {c
                    ? `${granted ? "Đồng ý" : "Đã rút"} ${dmy(granted ? c.grantedAt : c.revokedAt)}`
                    : "Chưa đồng ý"}
                </Text>
              </View>
              <Badge
                text={granted ? "Đã đồng ý" : c ? "Đã rút" : "Chưa"}
                tone={granted ? "success" : c ? "danger" : "muted"}
              />
              <Button
                small
                kind={granted ? "danger" : "outline"}
                title={granted ? "Rút" : "Ghi đồng ý"}
                onPress={() => open(granted ? "revoke" : "grant", code)}
              />
            </View>
          );
        })}
      </Card>
      <Sheet
        visible={!!sheet}
        title={
          sheet?.mode === "grant" ? `Ghi đồng ý: ${ch}` : `Rút đồng ý: ${ch}`
        }
        onClose={() => setSheet(null)}
      >
        {sheet?.mode === "grant" ? (
          <Text variant="muted">
            Chỉ ghi khi khách đã đồng ý rõ ràng. Đọc cho khách nghe nội dung
            dưới đây.
          </Text>
        ) : (
          <Text variant="muted">
            Dừng gửi ngay và gỡ khỏi các chiến dịch đang chờ gửi.
          </Text>
        )}
        <Chips
          items={SOURCES.map(([value, label]) => ({ value, label }))}
          value={source}
          onChange={(v) => setSource(v || "in_store")}
        />
        {sheet?.mode === "grant" && (
          <Field
            label="Nội dung khách đồng ý"
            required
            multiline
            value={text}
            onChangeText={setText}
          />
        )}
        <Field
          label="Bằng chứng"
          value={evidence}
          onChangeText={setEvidence}
          placeholder="Số phiếu, mã cuộc gọi…"
        />
        <Button
          title={sheet?.mode === "grant" ? "Ghi nhận" : "Rút đồng ý"}
          kind={sheet?.mode === "grant" ? "primary" : "danger"}
          disabled={sheet?.mode === "grant" && !text.trim()}
          loading={act.isPending}
          onPress={() =>
            void act
              .run({
                mode: sheet!.mode,
                body: {
                  channel: sheet!.channel,
                  source,
                  consentText:
                    sheet!.mode === "grant" ? text.trim() : undefined,
                  evidence: evidence.trim() || undefined,
                },
              })
              .then(() => setSheet(null))
              .catch(() => {})
          }
        />
        <Text variant="small" style={{ color: colors.muted }}>
          Ghi nhận kèm thời điểm, nguồn và người ghi để chứng minh khi cần.
        </Text>
      </Sheet>
    </>
  );
}
