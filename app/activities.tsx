import { router } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import {
  Badge,
  Button,
  Card,
  Chips,
  EnumBadge,
  Field,
  Sheet,
  Text,
  Empty,
} from "@/components/ui";
import { ACTIVITY_TYPE } from "@/constants/enums";
import { colors } from "@/constants/theme";
import {
  type Activity,
  useActivities,
  useCompleteActivity,
} from "@/hooks/field";
import { useAuth } from "@/store/auth";
import { dmyhm } from "@/utils/format";

type Due = "today" | "overdue" | "upcoming" | "done";
const NEXT: [string, string, () => Date][] = [
  ["tomorrow", "Sáng mai", () => at(1, 9)],
  ["d2", "2 ngày nữa", () => at(2, 9)],
  ["w1", "1 tuần nữa", () => at(7, 9)],
];
function at(days: number, hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

/** Hoàn thành việc: bắt buộc ghi kết quả; cơ hội còn mở phải hẹn việc kế tiếp (QT-43). */
export function CompleteSheet({
  a,
  onClose,
}: {
  a: Activity | null;
  onClose: () => void;
}) {
  const done = useCompleteActivity();
  const [result, setResult] = useState("");
  const [nextOn, setNextOn] = useState(false);
  const [type, setType] = useState("call");
  const [subject, setSubject] = useState("");
  const [when, setWhen] = useState("tomorrow");
  const need = Boolean(a?.opportunityId);
  const withNext = nextOn || need;
  return (
    <Sheet
      visible={!!a}
      title={a ? `Xong: ${a.subject}` : ""}
      onClose={onClose}
    >
      <Field
        label="Kết quả"
        required
        multiline
        value={result}
        onChangeText={setResult}
        placeholder="Khách nói gì, đã thống nhất gì"
      />
      {!need && (
        <Button
          small
          kind={nextOn ? "primary" : "outline"}
          title={nextOn ? "Có hẹn việc kế tiếp" : "Hẹn việc kế tiếp"}
          onPress={() => setNextOn(!nextOn)}
        />
      )}
      {need && (
        <Text variant="small" style={{ color: colors.warning }}>
          Cơ hội còn mở nên phải hẹn việc kế tiếp.
        </Text>
      )}
      {withNext && (
        <>
          <Chips
            items={Object.values(ACTIVITY_TYPE).map((t) => ({
              value: t.code,
              label: t.name,
            }))}
            value={type}
            onChange={(v) => setType(v || "call")}
          />
          <Field
            label="Việc kế tiếp"
            required
            value={subject}
            onChangeText={setSubject}
          />
          <Chips
            items={NEXT.map(([value, label]) => ({ value, label }))}
            value={when}
            onChange={(v) => setWhen(v || "tomorrow")}
          />
        </>
      )}
      <Button
        title="Ghi kết quả"
        loading={done.isPending}
        disabled={!result.trim() || (withNext && !subject.trim())}
        onPress={() =>
          void done
            .run({
              id: a!.id,
              result: result.trim(),
              nextActivity: withNext
                ? {
                    activityType: type,
                    subject: subject.trim(),
                    dueAt: NEXT.find((n) => n[0] === when)![2]().toISOString(),
                  }
                : undefined,
            })
            .then(() => {
              setResult("");
              setSubject("");
              onClose();
            })
            .catch(() => {})
        }
      />
    </Sheet>
  );
}

export default function ActivitiesScreen() {
  const me = useAuth((s) => s.user?.employeeId ?? undefined);
  const [due, setDue] = useState<Due>("today");
  const q = useActivities(due, me);
  const [done, setDone] = useState<Activity | null>(null);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12 }}>
        <Chips
          items={[
            { value: "today", label: "Hôm nay" },
            { value: "overdue", label: "Quá hạn" },
            { value: "upcoming", label: "Sắp tới" },
            { value: "done", label: "Đã xong" },
          ]}
          value={due}
          onChange={(v) => setDue((v || "today") as Due)}
        />
      </View>
      <FlatList
        data={q.data?.data ?? []}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ padding: 12, paddingTop: 0, gap: 10 }}
        refreshControl={
          <RefreshControl
            refreshing={q.isFetching}
            onRefresh={() => void q.refetch()}
          />
        }
        ListEmptyComponent={
          <Empty text="Không có việc" icon="checkmark-done-outline" />
        }
        renderItem={({ item: a }) => {
          const late =
            a.status === "planned" && a.dueAt && new Date(a.dueAt) < new Date();
          return (
            <Card
              style={{ gap: 6 }}
              onPress={
                a.customerId
                  ? () => router.push(`/customer/${a.customerId}`)
                  : undefined
              }
            >
              <View
                style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
              >
                <EnumBadge items={ACTIVITY_TYPE} code={a.activityType} />
                {a.source !== "manual" && (
                  <Badge text="Hệ thống" tone="muted" />
                )}
                <Text
                  variant="small"
                  style={{
                    marginLeft: "auto",
                    color: late ? colors.danger : colors.muted,
                  }}
                >
                  {dmyhm(a.status === "done" ? a.completedAt : a.dueAt)}
                </Text>
              </View>
              <Text style={{ fontWeight: "700" }}>{a.subject}</Text>
              {a.customer && <Text variant="muted">{a.customer.name}</Text>}
              {a.description ? (
                <Text variant="small">{a.description}</Text>
              ) : null}
              {a.status === "done" ? (
                <Text variant="small">Kết quả: {a.result}</Text>
              ) : (
                <Button small title="Hoàn thành" onPress={() => setDone(a)} />
              )}
            </Card>
          );
        }}
      />
      <CompleteSheet a={done} onClose={() => setDone(null)} />
    </View>
  );
}
