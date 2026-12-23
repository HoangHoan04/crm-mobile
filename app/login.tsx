import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Field, Text } from "@/components/ui";
import { API_URL } from "@/config/env";
import { colors } from "@/constants/theme";
import { useAuth } from "@/store/auth";

export default function LoginScreen() {
  const login = useAuth((s) => s.login);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!username || !password) {
      setError("Nhập tên đăng nhập và mật khẩu");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(username.trim(), password);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, justifyContent: "center", padding: 24, gap: 24 }}
      >
        <View style={{ alignItems: "center", gap: 12 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="people" size={32} color="#fff" />
          </View>
          <Text variant="title">CRM bán hàng</Text>
          <Text variant="muted">Đăng nhập bằng tài khoản nhân viên</Text>
        </View>
        <View style={{ gap: 14 }}>
          <Field
            label="Tên đăng nhập"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={setUsername}
            textContentType="username"
          />
          <Field
            label="Mật khẩu"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            textContentType="password"
            onSubmitEditing={submit}
          />
          {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
          <Button title="Đăng nhập" onPress={submit} loading={busy} />
        </View>
        <Text variant="small" style={{ textAlign: "center" }}>
          Máy chủ: {API_URL}
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
