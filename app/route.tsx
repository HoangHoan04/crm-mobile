import Ionicons from "@expo/vector-icons/Ionicons";
import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import {
  Badge,
  Button,
  Card,
  Chips,
  Empty,
  Field,
  SectionTitle,
  Sheet,
  Text,
} from "@/components/ui";
import { PHOTO_CATEGORY } from "@/constants/enums";
import { PendingJobs } from "@/components/PendingJobs";
import { colors } from "@/constants/theme";
import { type MyDay, type Stop, useMyDay } from "@/hooks/field";
import { usePendingJobs, useSyncQueue } from "@/hooks/offline";
import { EP } from "@/services/endpoints";
import {
  isNetworkError,
  type LocalPhoto,
  newRef,
  queue,
  sendCheckIn,
  sendCheckOut,
} from "@/services/offlineQueue";
import { dmyhm } from "@/utils/format";

/** Lấy vị trí hiện tại; không được phép hoặc lỗi thì vẫn cho check-in (máy chủ ghi không có tọa độ). */
async function currentPosition(): Promise<{ lat: number; lng: number } | null> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== "granted") return null;
    const p = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return { lat: p.coords.latitude, lng: p.coords.longitude };
  } catch {
    return null;
  }
}

const hhmm = (v: string) => dmyhm(v).slice(-5);

/** Chỉ lấy vị trí trong giờ làm (QT-44). Công ty chưa khai lịch làm việc thì không giới hạn. */
const inWorkHours = (h: MyDay["locationHours"]) =>
  h === undefined ||
  (h !== null &&
    Date.now() >= new Date(h.start).getTime() &&
    Date.now() <= new Date(h.end).getTime());

export default function RouteScreen() {
  const day = useMyDay();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const jobs = usePendingJobs((s) => s.jobs);
  const reloadJobs = usePendingJobs((s) => s.reload);
  const sync = useSyncQueue();
  const [out, setOut] = useState<{
    visitId?: string;
    ref: string;
    name: string;
  } | null>(null);
  const [note, setNote] = useState("");
  const [stockNote, setStockNote] = useState("");
  const [competitorNote, setCompetitorNote] = useState("");
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [cat, setCat] = useState("shelf");
  useFocusEffect(
    useCallback(() => {
      void sync();
    }, [sync]),
  );

  const d = day.data;
  const mayLocate = inWorkHours(d?.locationHours);
  // Lượt ghé còn trên máy: đọc từ hàng đợi nên tắt mở lại app vẫn thấy.
  const closedRefs = jobs.filter((j) => j.kind === "check-out");
  const isClosed = (ref: string, visitId?: string) =>
    closedRefs.some(
      (j) =>
        j.ref === ref ||
        (j.kind === "check-out" && !!visitId && j.visitId === visitId),
    );
  const localIns = jobs.filter((j) => j.kind === "check-in" && !j.error);
  const openRef = localIns.find((j) => !isClosed(j.ref));
  const localCustomers = new Set(
    localIns.map((j) => (j.body as { customerId: string }).customerId),
  );
  // Đã check-out trên máy nhưng máy chủ chưa biết thì coi như đã xong.
  const open =
    d?.openVisit && !isClosed("", d.openVisit.id) ? d.openVisit : null;
  const openCustomerId = openRef
    ? (openRef.body as { customerId: string }).customerId
    : open?.customerId;
  const openName =
    d?.stops.find((s) => s.customerId === openCustomerId)?.customerName ??
    d?.extraVisits.find((v) => v.id === open?.id)?.customer?.name ??
    "điểm bán";

  const checkIn = async (s: Stop) => {
    setBusy(s.customerId);
    const pos = mayLocate ? await currentPosition() : null;
    const ref = newRef();
    const body = {
      customerId: s.customerId,
      routeId: s.routeId,
      deviceAt: new Date().toISOString(),
      clientRef: ref,
      ...(pos
        ? {
            lat: pos.lat,
            lng: pos.lng,
            setCustomerLocation: s.latitude == null,
          }
        : {}),
    };
    try {
      const r = await sendCheckIn(body);
      Toast.show({
        type: r.data.abnormal ? "info" : "success",
        text1: r.message,
        text2:
          r.data.distanceMeters != null
            ? `Cách điểm bán ${r.data.distanceMeters} m`
            : undefined,
      });
      if (!pos && mayLocate)
        Toast.show({
          type: "info",
          text1: "Không lấy được vị trí",
          text2: "Lượt ghé được ghi không có tọa độ.",
        });
      void qc.invalidateQueries({ queryKey: [EP.ROUTE.MY_DAY] });
    } catch (e) {
      if (isNetworkError(e)) {
        await queue.add({
          kind: "check-in",
          ref,
          body,
          label: `Check-in ${s.customerName}`,
          at: body.deviceAt,
        });
        await reloadJobs();
        Toast.show({
          type: "info",
          text1: "Mất mạng: đã lưu check-in trên máy",
          text2: "Sẽ tự gửi khi có mạng, giữ đúng giờ check-in.",
        });
      } else
        Toast.show({
          type: "error",
          text1: "Không check-in được",
          text2: (e as Error).message,
        });
    } finally {
      setBusy(null);
    }
  };

  const pick = async (camera: boolean) => {
    if (camera && Platform.OS !== "web") {
      const p = await ImagePicker.requestCameraPermissionsAsync();
      if (!p.granted)
        return Toast.show({
          type: "error",
          text1: "Chưa cho phép dùng máy ảnh",
        });
    }
    const opts: ImagePicker.ImagePickerOptions = {
      mediaTypes: "images",
      quality: 0.6,
    };
    const r =
      camera && Platform.OS !== "web"
        ? await ImagePicker.launchCameraAsync(opts)
        : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets?.length) return;
    const a = r.assets[0];
    setPhotos((ps) => [
      ...ps,
      {
        category: cat,
        uri: a.uri,
        name: a.fileName ?? undefined,
        mimeType: a.mimeType ?? undefined,
      },
    ]);
  };

  const submitOut = async () => {
    if (!out) return;
    setBusy("out");
    const body = {
      deviceAt: new Date().toISOString(),
      note: note.trim(),
      stockNote: stockNote.trim() || undefined,
      competitorNote: competitorNote.trim() || undefined,
      photos,
    };
    try {
      const id = out.visitId ?? (await queue.visitIdOf(out.ref));
      if (!id) throw new Error("Không kết nối được máy chủ");
      await sendCheckOut(id, body);
      Toast.show({ type: "success", text1: "Đã check-out" });
      void qc.invalidateQueries({ queryKey: [EP.ROUTE.MY_DAY] });
    } catch (e) {
      if (!isNetworkError(e)) {
        setBusy(null);
        return Toast.show({
          type: "error",
          text1: "Không check-out được",
          text2: (e as Error).message,
        });
      }
      await queue.add({
        kind: "check-out",
        ref: out.ref || newRef(),
        visitId: out.visitId,
        body,
        label: `Check-out ${out.name}`,
        at: body.deviceAt,
      });
      await reloadJobs();
      Toast.show({
        type: "info",
        text1: "Mất mạng: đã lưu check-out trên máy",
      });
    }
    setOut(null);
    setNote("");
    setStockNote("");
    setCompetitorNote("");
    setPhotos([]);
    setBusy(null);
  };

  const hasOpen = Boolean(open || openRef);
  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={
        <RefreshControl
          refreshing={day.isFetching}
          onRefresh={() => {
            void sync();
            void day.refetch();
          }}
        />
      }
    >
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Ionicons name="map-outline" size={26} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: "700" }}>
            Đã ghé {d?.visited ?? 0}/{d?.planned ?? 0} điểm theo lịch
          </Text>
          <Text variant="small">
            {d?.locationHours === null
              ? "Hôm nay là ngày nghỉ: check-in không lấy vị trí."
              : d?.locationHours
                ? `Chỉ lấy vị trí khi bạn bấm check-in, từ ${hhmm(d.locationHours.start)} đến ${hhmm(d.locationHours.end)}.${mayLocate ? "" : " Đang ngoài giờ nên không lấy vị trí."}`
                : "Chỉ lấy vị trí khi bạn bấm check-in."}
          </Text>
        </View>
      </Card>
      <PendingJobs kinds={["check-in", "check-out"]} />
      {(open || openRef) && (
        <Card style={{ backgroundColor: colors.infoSoft, gap: 6 }}>
          <Text style={{ fontWeight: "700" }}>Đang ở: {openName}</Text>
          {open && (
            <Text variant="small">
              Check-in {dmyhm(open.checkInAt)}
              {open.abnormal
                ? ` · xa điểm bán ${open.distanceMeters} m (bất thường)`
                : ""}
            </Text>
          )}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              flex
              title="Check-out"
              onPress={() =>
                setOut({
                  visitId: openRef ? undefined : open?.id,
                  ref: openRef?.ref ?? "",
                  name: openName,
                })
              }
            />
            <Button
              flex
              kind="outline"
              title="Lấy đơn"
              onPress={() =>
                router.push({
                  pathname: "/dist-order/new",
                  params: { outletId: openCustomerId },
                })
              }
            />
          </View>
        </Card>
      )}
      <SectionTitle>Điểm cần ghé hôm nay</SectionTitle>
      {d?.stops.length ? (
        d.stops.map((s) => (
          <Card key={s.routeId + s.customerId} style={{ gap: 6 }}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Text style={{ fontWeight: "700", flex: 1 }}>
                {s.sequence}. {s.customerName}
              </Text>
              {s.visit ? (
                <Badge
                  text={s.visit.checkOutAt ? "Đã ghé" : "Đang ở"}
                  tone={s.visit.abnormal ? "warning" : "success"}
                />
              ) : localCustomers.has(s.customerId) ? (
                <Badge text="Chờ gửi" tone="warning" />
              ) : (
                <Badge text="Chưa ghé" tone="muted" />
              )}
            </View>
            <Text variant="small">
              {s.routeName}
              {s.address ? ` · ${s.address}` : ""}
              {s.openFrom || s.openTo
                ? ` · Mở cửa ${s.openFrom || "…"} đến ${s.openTo || "…"}`
                : ""}
            </Text>
            {s.visit?.abnormal && (
              <Text variant="small" style={{ color: colors.warning }}>
                Vị trí check-in cách điểm bán {s.visit.distanceMeters} m
              </Text>
            )}
            <View style={{ flexDirection: "row", gap: 8 }}>
              {!s.visit && !localCustomers.has(s.customerId) && (
                <Button
                  small
                  flex
                  title="Check-in"
                  loading={busy === s.customerId}
                  disabled={hasOpen}
                  onPress={() => void checkIn(s)}
                />
              )}
              {s.phone && (
                <Button
                  small
                  kind="outline"
                  title="Gọi"
                  onPress={() => void Linking.openURL(`tel:${s.phone}`)}
                />
              )}
              {s.latitude != null && (
                <Button
                  small
                  kind="outline"
                  title="Chỉ đường"
                  onPress={() =>
                    void Linking.openURL(
                      `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`,
                    )
                  }
                />
              )}
              <Button
                small
                kind="ghost"
                title="Hồ sơ"
                onPress={() => router.push(`/customer/${s.customerId}`)}
              />
            </View>
          </Card>
        ))
      ) : (
        <Empty text="Hôm nay không có tuyến" icon="map-outline" />
      )}
      <Sheet
        visible={!!out}
        title={`Check-out ${out?.name ?? ""}`}
        onClose={() => setOut(null)}
      >
        <Field
          label="Ghi nhận tại điểm bán"
          required
          multiline
          value={note}
          onChangeText={setNote}
          placeholder="Đã làm gì, khách phản hồi gì"
        />
        <Field
          label="Tồn kho tại điểm bán"
          value={stockNote}
          onChangeText={setStockNote}
        />
        <Field
          label="Đối thủ"
          value={competitorNote}
          onChangeText={setCompetitorNote}
        />
        <Chips
          items={Object.values(PHOTO_CATEGORY).map((c) => ({
            value: c.code,
            label: c.name,
          }))}
          value={cat}
          onChange={(v) => setCat(v || "shelf")}
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          {Platform.OS !== "web" && (
            <Button
              small
              flex
              kind="outline"
              title="Chụp ảnh"
              onPress={() => void pick(true)}
            />
          )}
          <Button
            small
            flex
            kind="outline"
            title="Chọn ảnh"
            onPress={() => void pick(false)}
          />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {photos.map((p, i) => (
            <View key={i} style={{ alignItems: "center" }}>
              <Image
                source={{ uri: p.uri }}
                style={{ width: 72, height: 72, borderRadius: 6 }}
              />
              <Text variant="small">{PHOTO_CATEGORY[p.category]?.name}</Text>
            </View>
          ))}
        </View>
        <Button
          title="Check-out"
          loading={busy === "out"}
          disabled={!note.trim()}
          onPress={() => void submitOut()}
        />
      </Sheet>
    </ScrollView>
  );
}
