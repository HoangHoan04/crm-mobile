import { useState } from "react";
import { ScrollView } from "react-native";
import Toast from "react-native-toast-message";
import { Button, Card, Field, Text } from "@/components/ui";
import { colors } from "@/constants/theme";
import { http } from "@/services/api";
import { EP } from "@/services/endpoints";
import { useAuth } from "@/store/auth";

/** Bắt buộc đổi mật khẩu tạm khi đăng nhập lần đầu; cũng dùng để đổi mật khẩu bình thường. */
export default function ChangePasswordScreen() {
  const { user, markPasswordChanged, logout } = useAuth();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const weak = next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next);
  const submit = async () => {
    if (weak)
      return Toast.show({
        type: "error",
        text1: "Mật khẩu mới tối thiểu 8 ký tự, có cả chữ và số",
      });
    if (next !== again)
      return Toast.show({ type: "error", text1: "Hai lần nhập không khớp" });
    setBusy(true);
    try {
      const r = await http.post<{ message: string }>(EP.AUTH.UPDATE_PASSWORD, {
        currentPassword: cur,
        newPassword: next,
      });
      Toast.show({ type: "success", text1: r.message || "Đã đổi mật khẩu" });
      await markPasswordChanged();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Không đổi được",
        text2: (e as Error).message,
      });
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {user?.mustChangePassword && (
        <Card style={{ backgroundColor: colors.warningSoft }}>
          <Text>
            Bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu mới để tiếp tục.
          </Text>
        </Card>
      )}
      <Field
        label={user?.mustChangePassword ? "Mật khẩu tạm" : "Mật khẩu hiện tại"}
        secureTextEntry
        value={cur}
        onChangeText={setCur}
      />
      <Field
        label="Mật khẩu mới"
        secureTextEntry
        value={next}
        onChangeText={setNext}
        placeholder="Tối thiểu 8 ký tự, có chữ và số"
      />
      <Field
        label="Nhập lại mật khẩu mới"
        secureTextEntry
        value={again}
        onChangeText={setAgain}
      />
      <Button
        title="Đổi mật khẩu"
        loading={busy}
        disabled={!cur || !next}
        onPress={() => void submit()}
      />
      {user?.mustChangePassword && (
        <Button kind="ghost" title="Đăng xuất" onPress={() => void logout()} />
      )}
    </ScrollView>
  );
}
