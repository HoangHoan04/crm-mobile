import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import type { Msg } from "@/types/crm";

/** Mutation có toast thành công/lỗi và làm mới các truy vấn liên quan. */
export function useApiMutation<TVars, TRes extends Msg = Msg>(
  fn: (vars: TVars) => Promise<TRes>,
  opts: { invalidate?: QueryKey[]; onSuccess?: (res: TRes) => void } = {},
) {
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: fn,
    onSuccess: (res) => {
      (opts.invalidate ?? []).forEach((queryKey) =>
        qc.invalidateQueries({ queryKey }),
      );
      Toast.show({ type: "success", text1: res?.message || "Thành công" });
      opts.onSuccess?.(res);
    },
    onError: (e: Error) =>
      Toast.show({
        type: "error",
        text1: "Không thực hiện được",
        text2: e.message,
      }),
  });
  return { run: m.mutateAsync, isPending: m.isPending };
}
