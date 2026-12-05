"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublic } from "../revalidate";

import { createServiceClient, getRequestMeta } from "../supabase/server";
import { requireAdmin } from "../auth";
import { testimonialSchema } from "../validation";
import type { TestimonialStatus } from "../types";

type Result = { ok: true; message?: string } | { ok: false; error: string };

/* ------------------------------------------------------------------
 * إرسال رأي من الزوار (عام) — يُحفظ "بانتظار المراجعة"
 * ------------------------------------------------------------------ */

const WINDOW_MS = 60 * 60 * 1000; // ساعة
const MAX_PER_WINDOW = 3;
const buckets = new Map<string, number[]>();

function allow(key: string) {
  const now = Date.now();
  const list = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    buckets.set(key, list);
    return false;
  }
  list.push(now);
  buckets.set(key, list);
  return true;
}

export async function submitTestimonial(formData: FormData): Promise<Result> {
  const parsed = testimonialSchema.safeParse({
    name: formData.get("name") ?? "",
    event_type: formData.get("event_type") ?? "",
    rating: formData.get("rating") ?? "",
    message: formData.get("message") ?? "",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "يرجى مراجعة الحقول." };
  }
  if (formData.get("consent") !== "on") {
    return { ok: false, error: "يرجى الموافقة على نشر رأيك باسمك بعد المراجعة." };
  }
  const input = parsed.data;

  // honeypot: نتظاهر بالنجاح دون حفظ
  if (input.website) return { ok: true };

  const { ip } = await getRequestMeta();
  if (!allow(`testi:${ip ?? "unknown"}`)) {
    return { ok: false, error: "أرسلت عدة آراء خلال وقت قصير. حاول لاحقًا." };
  }

  const supabase = await createServiceClient();
  const { error } = await supabase.from("testimonials").insert({
    name: input.name,
    event_type: input.event_type || null,
    rating: input.rating,
    message: input.message,
    status: "pending",
    source: "visitor",
    ip_address: ip,
  });
  if (error) {
    console.error("testimonials insert failed:", error.message);
    return { ok: false, error: "تعذّر إرسال رأيك الآن. حاول مرة أخرى بعد قليل." };
  }

  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message: "شكرًا لك! وصلنا رأيك وسيظهر في الموقع بعد مراجعته من الإدارة.",
  };
}

/* ------------------------------------------------------------------
 * إدارة الآراء (لوحة التحكم)
 * ------------------------------------------------------------------ */

function revalidateAll() {
  revalidatePublic();
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/testimonials");
}

export async function setTestimonialStatus(id: string, status: TestimonialStatus): Promise<Result> {
  await requireAdmin();
  if (!["pending", "approved", "rejected"].includes(status)) {
    return { ok: false, error: "حالة غير صحيحة." };
  }
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("testimonials")
    .update({
      status,
      approved_at: status === "approved" ? new Date().toISOString() : null,
      ...(status !== "approved" ? { featured: false } : {}),
    })
    .eq("id", id);
  if (error) return { ok: false, error: "تعذّر تحديث الحالة." };
  revalidateAll();
  return {
    ok: true,
    message:
      status === "approved"
        ? "تم النشر — الرأي ظاهر الآن في الصفحة الرئيسية."
        : status === "rejected"
          ? "تم إخفاء الرأي."
          : "أُعيد الرأي إلى قائمة المراجعة.",
  };
}

export async function toggleTestimonialFeatured(id: string, featured: boolean): Promise<Result> {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("testimonials")
    .update({ featured })
    .eq("id", id)
    .eq("status", "approved");
  if (error) return { ok: false, error: "تعذّر التحديث." };
  revalidateAll();
  return { ok: true, message: featured ? "سيظهر هذا الرأي أولًا." : "أُزيل التمييز." };
}

export async function deleteTestimonial(id: string): Promise<Result> {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return { ok: false, error: "تعذّر الحذف." };
  revalidateAll();
  return { ok: true, message: "تم حذف الرأي نهائيًا." };
}

/** تعديل نص رأي (تصحيح إملائي مثلًا) أو إضافة رأي وصل عبر واتساب */
export async function saveTestimonialAsAdmin(formData: FormData): Promise<Result> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const parsed = testimonialSchema.safeParse({
    name: formData.get("name") ?? "",
    event_type: formData.get("event_type") ?? "",
    rating: formData.get("rating") ?? "",
    message: formData.get("message") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "يرجى مراجعة الحقول." };
  }
  const input = parsed.data;
  const supabase = await createServiceClient();

  const fields = {
    name: input.name,
    event_type: input.event_type || null,
    rating: input.rating,
    message: input.message,
  };

  const { error } = id
    ? await supabase.from("testimonials").update(fields).eq("id", id)
    : await supabase.from("testimonials").insert({
        ...fields,
        status: "approved",
        source: "admin",
        approved_at: new Date().toISOString(),
      });
  if (error) return { ok: false, error: "تعذّر الحفظ." };
  revalidateAll();
  return { ok: true, message: id ? "تم حفظ التعديلات." : "تمت إضافة الرأي ونشره." };
}
