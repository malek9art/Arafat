"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createServiceClient, getRequestMeta } from "../supabase/server";
import { requireAdmin } from "../auth";
import { contactSchema } from "../validation";

/* ------------------------------------------------------------------
 * الرسائل الواردة من نموذج التواصل
 * ------------------------------------------------------------------ */

// حماية من الإساءة: حد أقصى للطلبات لكل عنوان IP (في الذاكرة)
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // ساعة واحدة
const RATE_LIMIT_MAX = 5;
const rateBuckets = new Map<string, number[]>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

export async function sendContactMessage(formData: FormData) {
  const parsed = contactSchema.safeParse({
    name: (formData.get("name") as string) ?? "",
    email: (formData.get("email") as string) ?? "",
    phone: (formData.get("phone") as string) ?? "",
    service_type: (formData.get("service_type") as string) ?? "",
    event_date: (formData.get("event_date") as string) ?? "",
    event_location: (formData.get("event_location") as string) ?? "",
    message: (formData.get("message") as string) ?? "",
    website: (formData.get("website") as string) ?? "",
  });
  if (!parsed.success) {
    // رسالة واضحة للزائر بدل خطأ عام (أخطاء الخادم تُخفى في الإنتاج)
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "يرجى مراجعة الحقول المطلوبة.",
    } as const;
  }
  const input = parsed.data;

  // حماية من الرسائل المزعجة: حقل الـ honeypot يجب أن يكون فارغًا
  if (input.website) {
    return { ok: true, silent: true } as const;
  }

  const { ip } = await getRequestMeta();
  // غياب عنوان IP لا يعني إساءة — نستخدم مفتاحًا مشتركًا بدل رفض الزائر
  if (!checkRateLimit(`msg:${ip || "unknown"}`)) {
    return {
      ok: false,
      error: "تم إرسال عدد كبير من الرسائل من جهتك. جرّب لاحقًا.",
    } as const;
  }

  const supabase = await createServiceClient();
  const base = {
    name: input.name,
    email: input.email || null,
    phone: input.phone || null,
    service_type: input.service_type || null,
    message: input.message,
    ip_address: ip,
  };
  // منع التكرار: نفس الرقم ونفس النص خلال 10 دقائق (نقر مزدوج أو إعادة إرسال)
  const { data: dup } = await supabase
    .from("contact_messages")
    .select("id")
    .eq("phone", base.phone ?? "")
    .eq("message", base.message)
    .gte("created_at", new Date(Date.now() - 10 * 60 * 1000).toISOString())
    .limit(1);
  if (dup && dup.length > 0) {
    return { ok: true } as const;
  }

  let { error } = await supabase.from("contact_messages").insert({
    ...base,
    event_date: input.event_date ? input.event_date : null,
    event_location: input.event_location ? input.event_location : null,
  });
  // توافق رجعي: إن لم تُطبَّق الترحيلة 003 بعد (الأعمدة غير موجودة)،
  // نحفظ التاريخ والموقع داخل نص الرسالة كي لا يتعطّل نموذج الحجز.
  if (error && /event_date|event_location|column|PGRST204|42703/i.test(`${error.code} ${error.message}`)) {
    const extra = [
      input.event_date ? `تاريخ المناسبة: ${input.event_date}` : "",
      input.event_location ? `الموقع: ${input.event_location}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    ({ error } = await supabase.from("contact_messages").insert({
      ...base,
      message: extra ? `${extra}\n\n${input.message}` : input.message,
    }));
  }
  if (error) {
    console.error("contact_messages insert failed:", error.message);
    return {
      ok: false,
      error: "تعذّر إرسال الرسالة الآن. جرّب مجددًا أو تواصل مباشرة عبر واتساب أو الهاتف.",
    } as const;
  }

  revalidatePath("/admin", "layout");
  return { ok: true } as const;
}

/* ------------------------------------------------------------------
 * إدارة الرسائل في لوحة التحكم
 * ------------------------------------------------------------------ */

export async function updateMessageStatus(
  messageId: string,
  status: "new" | "following" | "done"
) {
  await requireAdmin();
  const schema = z.object({
    status: z.enum(["new", "following", "done"]),
  });
  schema.parse({ status });

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("contact_messages")
    .update({ status })
    .eq("id", messageId);
  if (error) throw new Error(`تحديث حالة الرسالة فشل: ${error.message}`);
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${messageId}`);
}

export async function deleteMessage(messageId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", messageId);
  if (error) throw new Error(`حذف الرسالة فشل: ${error.message}`);
  revalidatePath("/admin", "layout");
}

// إجراءات تسجيل الدخول/الخروج وكلمة المرور انتقلت إلى lib/actions/auth.ts
