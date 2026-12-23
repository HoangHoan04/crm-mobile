import { router } from "expo-router";
import { Alert, ScrollView } from "react-native";
import { Button, Card, InfoRow, Text } from "@/components/ui";
import { API_URL } from "@/config/env";
import { useAuth } from "@/store/auth";

export default function AccountScreen() {
  const { user, logout } = useAuth();
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Card>
        <Text variant="h2">{user?.fullName}</Text>
        <InfoRow label="Tên đăng nhập" value={user?.username} />
        <InfoRow label="Mã nhân viên" value={user?.employeeCode ?? "—"} />
        <InfoRow
          label="Quyền quản trị"
          value={user?.isAdmin ? "Có" : "Không"}
        />
        <InfoRow label="Máy chủ" value={API_URL} />
      </Card>
      <Button
        title="Chỉ tiêu & hoa hồng"
        kind="outline"
        onPress={() => router.push("/performance")}
      />
      <Button
        title="Đổi mật khẩu"
        kind="outline"
        onPress={() => router.push("/password")}
      />
      <Button
        title="Đăng xuất"
        kind="danger"
        onPress={() =>
          Alert.alert("Đăng xuất", "Bạn muốn đăng xuất khỏi thiết bị này?", [
            { text: "Hủy", style: "cancel" },
            {
              text: "Đăng xuất",
              style: "destructive",
              onPress: () => void logout(),
            },
          ])
        }
      />
    </ScrollView>
  );
}
