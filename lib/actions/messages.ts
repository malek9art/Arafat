"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { headers } from "next/headers";

import { createClient, createServiceClient, getRequestMeta } from "../supabase/server";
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
  if (!ip || !checkRateLimit(`msg:${ip}`)) {
    return {
      ok: false,
      error: "تم إرسال عدد كبير من الرسائل من جهتك. جرّب لاحقًا.",
    } as const;
  }

  const supabase = await createServiceClient();
  const base = {
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    service_type: input.service_type || null,
    message: input.message,
    ip_address: ip,
  };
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

  revalidatePath("/contact");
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
  revalidatePath("/admin/messages");
}

/* ------------------------------------------------------------------
 * تسجيل الدخول / الخروج / استعادة كلمة المرور
 * ------------------------------------------------------------------ */

export async function loginAction(formData: FormData) {
  const email = ((formData.get("email") as string) ?? "").trim();
  const password = (formData.get("password") as string) ?? "";

  if (!email || !password) {
    return { ok: false, error: "أدخل البريد الإلكتروني وكلمة المرور." };
  }

  const supabase = await createClient();
  const { error, data } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    // تحويل أخطاء Supabase إلى رسائل عربية واضحة ومرتبة حسب السبب
    const code = error.code ?? "";
    let message = error.message;
    if (
      code === "invalid_credentials" ||
      /invalid login credentials/i.test(error.message)
    ) {
      message = "البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق من البيانات وحاول مرة أخرى.";
    } else if (/email not confirmed/i.test(error.message)) {
      message = "البريد الإلكتروني غير مفعّل. تحقّق من صندوق الوارد واستقبل رابط التفعيل.";
    } else if (/network|fetch|aborted|timeout/i.test(error.message)) {
      message = "تعذّر الاتصال بالخادم. تحقّق من اتصالك بالإنترنت وحاول مرة أخرى.";
    } else if (/user not found/i.test(error.message)) {
      message = "لا يوجد حساب بهذا البريد. تحقّق من البريد الإلكتروني.";
    }
    return { ok: false, error: message };
  }

  // تأكيد نجاح تسجيل الدخول ووجود المستخدم
  const userId = (data as { user?: { id?: string } } | null)?.user?.id;
  if (!userId) {
    return { ok: false, error: "تعذّر تأكيد الجلسة. جرّب مرة أخرى." };
  }

  return { ok: true };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = (formData.get("email") as string) ?? "";
  const supabase = await createClient();
  const store = await headers();
  const host = store.get("host");
  const protocol = store.get("x-forwarded-proto") ?? "https";
  const origin = host ? `${protocol}://${host}` : "";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/admin/login?reset=1`,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function updatePasswordAction(formData: FormData) {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) {
    return { ok: false, error: "لا توجد جلسة نشطة" };
  }
  const newPassword = (formData.get("new_password") as string) ?? "";
  if (newPassword.length < 8) {
    return { ok: false, error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
