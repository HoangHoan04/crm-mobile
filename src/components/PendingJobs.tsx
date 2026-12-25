import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";
import { Button, Card, Text } from "@/components/ui";
import { colors } from "@/constants/theme";
import { usePendingJobs, useSyncQueue } from "@/hooks/offline";
import { type Job, queue } from "@/services/offlineQueue";
import { dmyhm } from "@/utils/format";

/** Việc lưu trên máy chưa gửi được: đang chờ mạng, hoặc máy chủ từ chối và cần người dùng quyết định. */
export function PendingJobs({ kinds }: { kinds: Job["kind"][] }) {
  const { jobs, reload } = usePendingJobs();
  const sync = useSyncQueue();
  const mine = jobs.filter((j) => kinds.includes(j.kind));
  const waiting = mine.filter((j) => !j.error);
  const rejected = mine.filter((j) => j.error);
  if (!mine.length) return null;
  return (
    <View style={{ gap: 10 }}>
      {waiting.length > 0 && (
        <Card
          style={{
            backgroundColor: colors.warningSoft,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Ionicons
            name="cloud-offline-outline"
            size={20}
            color={colors.warning}
          />
          <View style={{ flex: 1 }}>
            <Text>{waiting.length} thao tác chờ gửi khi có mạng</Text>
            {waiting.map((j) => (
              <Text key={j.kind + j.ref} variant="small">
                {j.label} · {dmyhm(j.at)}
              </Text>
            ))}
          </View>
          <Button
            small
            kind="outline"
            title="Gửi lại"
            onPress={() => void sync()}
          />
        </Card>
      )}
      {rejected.map((j) => (
        <Card
          key={j.kind + j.ref}
          style={{ backgroundColor: colors.dangerSoft, gap: 6 }}
        >
          <Text style={{ fontWeight: "700" }}>
            {j.label} · {dmyhm(j.at)}
          </Text>
          <Text>Máy chủ từ chối: {j.error}</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              small
              kind="outline"
              title="Gửi lại"
              onPress={() => void queue.reject(j).then(sync)}
            />
            <Button
              small
              kind="ghost"
              title="Bỏ"
              onPress={() => void queue.remove(j).then(reload)}
            />
          </View>
        </Card>
      ))}
    </View>
  );
}
