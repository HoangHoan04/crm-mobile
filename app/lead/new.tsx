import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ScrollView } from "react-native";
import { z } from "zod";
import { CardScan } from "@/components/CardScan";
import { DuplicateNotice } from "@/components/DuplicateNotice";
import { Button, Field, Select } from "@/components/ui";
import { LEAD_RATING } from "@/constants/enums";
import { useCheckDuplicate, useCreateLead } from "@/hooks/leads";
import { useLeadSources } from "@/hooks/options";

const schema = z
  .object({
    fullName: z.string().trim().min(1, "Nhập họ tên"),
    companyName: z.string().optional(),
    jobTitle: z.string().optional(),
    phone: z.string().optional(),
    email: z.union([z.literal(""), z.email("Email không hợp lệ")]).optional(),
    leadSourceId: z.string({ error: "Chọn nguồn" }).min(1, "Chọn nguồn"),
    rating: z.string().optional(),
    expectedAmount: z.string().regex(/^\d*$/, "Chỉ nhập số").optional(),
    need: z.string().optional(),
  })
  .refine((v) => Boolean(v.phone || v.email), {
    message: "Cần ít nhất số điện thoại hoặc email",
    path: ["phone"],
  });

type FormValues = z.infer<typeof schema>;

export default function NewLeadScreen() {
  const sources = useLeadSources();
  const { control, handleSubmit, watch, formState, setValue, getValues } =
    useForm<FormValues>({
      resolver: zodResolver(schema),
      defaultValues: {},
    });
  const dup = useCheckDuplicate(watch("phone"), watch("email"));
  const create = useCreateLead((id) => router.replace(`/lead/${id}`));

  const onSubmit = (v: FormValues) => {
    const body: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v))
      if (val !== "" && val !== undefined)
        body[k] = k === "expectedAmount" ? Number(val) : val;
    void create.run(body).catch(() => undefined);
  };

  const text = (name: keyof FormValues, label: string, extra: object = {}) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field
          label={label}
          value={field.value ?? ""}
          onChangeText={field.onChange}
          error={formState.errors[name]?.message}
          {...extra}
        />
      )}
    />
  );

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 14 }}
      keyboardShouldPersistTaps="handled"
    >
      <CardScan
        onRead={(card) => {
          for (const k of [
            "fullName",
            "companyName",
            "jobTitle",
            "phone",
            "email",
          ] as const)
            if (card.fields[k])
              setValue(k, card.fields[k], { shouldValidate: true });
          const more = [card.fields.address, card.fields.website]
            .filter(Boolean)
            .join(", ");
          if (more && !getValues("need"))
            setValue("need", `Danh thiếp: ${more}`);
        }}
      />
      <DuplicateNotice items={dup.data} />
      {text("fullName", "Họ tên *")}
      {text("companyName", "Công ty")}
      {text("jobTitle", "Chức danh")}
      {text("phone", "Điện thoại", { keyboardType: "phone-pad" })}
      {text("email", "Email", {
        keyboardType: "email-address",
        autoCapitalize: "none",
      })}
      <Controller
        control={control}
        name="leadSourceId"
        render={({ field }) => (
          <Select
            label="Nguồn"
            required
            value={field.value}
            onChange={field.onChange}
            options={sources.data ?? []}
            error={formState.errors.leadSourceId?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <Select
            label="Đánh giá"
            value={field.value}
            onChange={field.onChange}
            options={Object.values(LEAD_RATING).map((r) => ({
              label: r.name,
              value: r.code,
            }))}
          />
        )}
      />
      {text("expectedAmount", "Giá trị dự kiến (₫)", {
        keyboardType: "number-pad",
      })}
      {text("need", "Nhu cầu", { multiline: true })}
      <Button
        title="Lưu tiềm năng"
        onPress={handleSubmit(onSubmit)}
        loading={create.isPending}
      />
    </ScrollView>
  );
}
