import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { View } from "react-native";
import { Button, Text } from "@/components/ui";
import { useCardEnabled } from "@/hooks/leads";
import { type CardResult, readBusinessCard } from "@/services/offlineQueue";

const LABEL: Record<string, string> = {
  fullName: "họ tên",
  companyName: "công ty",
  jobTitle: "chức danh",
  phone: "điện thoại",
  email: "email",
  address: "địa chỉ",
};

/** Chụp danh thiếp rồi điền sẵn biểu mẫu; người dùng xem lại trước khi lưu (K-20). */
export function CardScan({ onRead }: { onRead: (card: CardResult) => void }) {
  const on = useCardEnabled();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  if (!on) return null;

  const scan = async (camera: boolean) => {
    setNote("");
    try {
      if (camera) {
        const p = await ImagePicker.requestCameraPermissionsAsync();
        if (!p.granted)
          return setNote("Bạn cần cho phép dùng máy ảnh để chụp danh thiếp.");
      }
      const opts: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.6,
      };
      const r = camera
        ? await ImagePicker.launchCameraAsync(opts)
        : await ImagePicker.launchImageLibraryAsync(opts);
      if (r.canceled) return;
      setBusy(true);
      const a = r.assets[0];
      const card = await readBusinessCard({
        category: "card",
        uri: a.uri,
        name: a.fileName ?? undefined,
        mimeType: a.mimeType,
      });
      onRead(card);
      const unsure = card.unsure.map((k) => LABEL[k]).filter(Boolean);
      setNote(
        unsure.length
          ? `Đã điền. Chữ mờ, hãy xem lại: ${unsure.join(", ")}.`
          : "Đã điền từ danh thiếp, hãy xem lại trước khi lưu.",
      );
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 8 }}>
      <Button
        title={busy ? "Đang đọc danh thiếp…" : "Chụp danh thiếp"}
        kind="outline"
        loading={busy}
        onPress={() => void scan(true)}
      />
      <Button
        title="Chọn ảnh danh thiếp có sẵn"
        kind="ghost"
        disabled={busy}
        onPress={() => void scan(false)}
      />
      {note ? <Text>{note}</Text> : null}
    </View>
  );
}
