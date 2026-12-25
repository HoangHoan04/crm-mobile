import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Loading } from "@/components/ui";
import { colors } from "@/constants/theme";
import { usePush } from "@/hooks/notifications";
import { useOfflineSync } from "@/hooks/offline";
import { useAuth } from "@/store/auth";

const queryClient = new QueryClient({
  defaultOptions: {
    // Mất mạng vẫn chạy truy vấn để lấy được bản lưu trên máy.
    queries: { retry: 1, staleTime: 30_000, networkMode: "always" },
    mutations: { networkMode: "always" },
  },
});

/** Việc chạy nền của người đã đăng nhập: thông báo đẩy, gửi hàng đợi ngoại tuyến. */
function Background() {
  const user = useAuth((s) => s.user);
  const id = user && !user.mustChangePassword ? user.id : undefined;
  usePush(id);
  useOfflineSync(id);
  // Đổi người dùng thì bỏ dữ liệu còn trong bộ nhớ của người trước.
  useEffect(() => {
    if (!id) return;
    return () => queryClient.clear();
  }, [id]);
  return null;
}

export default function RootLayout() {
  const { ready, user, bootstrap } = useAuth();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  if (!ready) return <Loading />;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.text },
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Protected guard={!user}>
            <Stack.Screen name="login" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={!!user && !!user.mustChangePassword}>
            <Stack.Screen
              name="change-password"
              options={{ title: "Đổi mật khẩu" }}
            />
          </Stack.Protected>
          <Stack.Protected guard={!!user && !user.mustChangePassword}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="activities"
              options={{ title: "Việc cần làm" }}
            />
            <Stack.Screen
              name="notifications"
              options={{ title: "Thông báo" }}
            />
            <Stack.Screen name="route" options={{ title: "Tuyến hôm nay" }} />
            <Stack.Screen
              name="performance"
              options={{ title: "Chỉ tiêu & hoa hồng" }}
            />
            <Stack.Screen name="password" options={{ title: "Đổi mật khẩu" }} />
            <Stack.Screen
              name="lead/new"
              options={{ title: "Thêm tiềm năng", presentation: "modal" }}
            />
            <Stack.Screen name="lead/[id]" options={{ title: "Tiềm năng" }} />
            <Stack.Screen
              name="opportunity/[id]"
              options={{ title: "Cơ hội" }}
            />
            <Stack.Screen
              name="customer/[id]"
              options={{ title: "Khách hàng" }}
            />
            <Stack.Screen
              name="quotation/new"
              options={{ title: "Tạo báo giá", presentation: "modal" }}
            />
            <Stack.Screen
              name="quotation/[id]"
              options={{ title: "Báo giá" }}
            />
            <Stack.Screen name="order/[id]" options={{ title: "Đơn hàng" }} />
            <Stack.Screen name="account" options={{ title: "Tài khoản" }} />
            <Stack.Screen name="tickets" options={{ title: "Phiếu yêu cầu" }} />
            <Stack.Screen
              name="ticket/new"
              options={{ title: "Tiếp nhận yêu cầu", presentation: "modal" }}
            />
            <Stack.Screen
              name="ticket/[id]"
              options={{ title: "Phiếu yêu cầu" }}
            />
            <Stack.Screen
              name="dist-order/new"
              options={{ title: "Lấy đơn điểm bán", presentation: "modal" }}
            />
            <Stack.Screen
              name="dist-order/[id]"
              options={{ title: "Đơn điểm bán" }}
            />
          </Stack.Protected>
        </Stack>
        <Background />
        <Toast />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
