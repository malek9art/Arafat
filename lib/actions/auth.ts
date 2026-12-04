"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_URL,
  createClient,
  createServiceClient,
  getRequestMeta,
} from "../supabase/server";
import { requireAdmin } from "../auth";
import { RECOVERY_COOKIE } from "../auth-constants";

type Result = { ok: true; message?: string } | { ok: false; error: string };


const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;

/* ------------------------------------------------------------------
 * حد بسيط لمحاولات الدخول لكل IP (أفضل جهد — في الذاكرة)
 * Supabase يطبّق حدوده الخاصة أيضًا.
 * ------------------------------------------------------------------ */
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;
const loginAttempts = new Map<string, number[]>();

function tooManyAttempts(key: string) {
  const now = Date.now();
  const list = (loginAttempts.get(key) ?? []).filter(
    (t) => now - t < LOGIN_WINDOW_MS
  );
  loginAttempts.set(key, list);
  return list.length >= LOGIN_MAX_ATTEMPTS;
}
function recordAttempt(key: string) {
  const list = loginAttempts.get(key) ?? [];
  list.push(Date.now());
  loginAttempts.set(key, list);
}

/** ترجمة أخطاء Supabase Auth إلى رسائل عربية واضحة */
function authErrorMessage(error: { message: string; code?: string; status?: number }) {
  const code = error.code ?? "";
  const msg = error.message ?? "";
  if (code === "invalid_credentials" || /invalid login credentials/i.test(msg))
    return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  if (code === "email_not_confirmed" || /email not confirmed/i.test(msg))
    return "البريد الإلكتروني غير مفعّل بعد.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || error.status === 429 || /rate limit|too many/i.test(msg))
    return "محاولات كثيرة خلال وقت قصير. انتظر قليلًا ثم حاول مجددًا.";
  if (code === "same_password" || /should be different/i.test(msg))
    return "كلمة المرور الجديدة يجب أن تختلف عن الحالية.";
  if (code === "weak_password" || /weak|at least/i.test(msg))
    return "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل مع أرقام ورموز.";
  if (code === "email_exists" || /already (been )?registered|already exists/i.test(msg))
    return "هذا البريد مستخدم لحساب آخر.";
  if (/network|fetch|aborted|timeout/i.test(msg))
    return "تعذّر الاتصال بالخادم. تحقّق من اتصالك وحاول مرة أخرى.";
  return "تعذّر إتمام العملية. حاول مرة أخرى.";
}

async function siteOrigin() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv && !/localhost/.test(fromEnv)) return fromEnv;
  const store = await headers();
  const host = store.get("x-forwarded-host") ?? store.get("host");
  const protocol = store.get("x-forwarded-proto") ?? "https";
  return host ? `${protocol}://${host}` : fromEnv ?? "";
}

/** التحقق من كلمة المرور الحالية دون المساس بجلسة المتصفح */
async function verifyPassword(email: string, password: string) {
  const { createClient: createStateless } = await import("@supabase/supabase-js");
  const client = createStateless(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (!error) await client.auth.signOut({ scope: "local" }).catch(() => {});
  return !error;
}

/* ------------------------------------------------------------------
 * تسجيل الدخول / الخروج
 * ------------------------------------------------------------------ */

export async function loginAction(formData: FormData): Promise<Result> {
  const email = ((formData.get("email") as string) ?? "").trim().toLowerCase();
  const password = (formData.get("password") as string) ?? "";

  if (!email || !password) {
    return { ok: false, error: "أدخل البريد الإلكتروني وكلمة المرور." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "صيغة البريد الإلكتروني غير صحيحة." };
  }

  const { ip } = await getRequestMeta();
  const key = ip ?? "unknown";
  if (tooManyAttempts(key)) {
    return {
      ok: false,
      error: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا، أو استعد كلمة المرور.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data?.user) {
    recordAttempt(key);
    return { ok: false, error: error ? authErrorMessage(error) : "تعذّر تأكيد الجلسة. حاول مرة أخرى." };
  }

  // التأكد من أن الحساب يملك صلاحية الإدارة
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    recordAttempt(key);
    return { ok: false, error: "هذا الحساب لا يملك صلاحية الدخول إلى لوحة التحكم." };
  }

  loginAttempts.delete(key);
  return { ok: true };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/admin/login?logged-out=1");
}

/* ------------------------------------------------------------------
 * استعادة كلمة المرور
 * ------------------------------------------------------------------ */

export async function requestPasswordResetAction(formData: FormData): Promise<Result> {
  const email = ((formData.get("email") as string) ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "أدخل بريدًا إلكترونيًا صحيحًا." };
  }

  const supabase = await createClient();
  const origin = await siteOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/admin/auth/callback?next=/admin/account`,
  });

  // لا نكشف إن كان البريد مسجّلًا أم لا — إلا عند تجاوز حد الإرسال
  if (error && (error.status === 429 || /rate limit/i.test(error.message))) {
    return { ok: false, error: authErrorMessage(error) };
  }
  return {
    ok: true,
    message:
      "إن كان البريد مسجّلًا فستصلك رسالة برابط الاستعادة خلال دقائق. تحقّق أيضًا من مجلد الرسائل غير المرغوبة.",
  };
}

/* ------------------------------------------------------------------
 * إعدادات الحساب (داخل لوحة التحكم)
 * ------------------------------------------------------------------ */

export async function changePasswordAction(formData: FormData): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, error: "انتهت الجلسة. سجّل الدخول مجددًا." };

  const current = (formData.get("current_password") as string) ?? "";
  const next = (formData.get("new_password") as string) ?? "";
  const confirm = (formData.get("confirm_password") as string) ?? "";

  const store = await cookies();
  const recovering = store.get(RECOVERY_COOKIE)?.value === "1";

  if (next.length < MIN_PASSWORD) {
    return { ok: false, error: `كلمة المرور يجب أن تكون ${MIN_PASSWORD} أحرف على الأقل.` };
  }
  if (next !== confirm) {
    return { ok: false, error: "تأكيد كلمة المرور غير مطابق." };
  }
  if (!recovering) {
    if (!current) return { ok: false, error: "أدخل كلمة المرور الحالية." };
    if (!(await verifyPassword(user.email, current))) {
      return { ok: false, error: "كلمة المرور الحالية غير صحيحة." };
    }
  }

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) return { ok: false, error: authErrorMessage(error) };

  if (recovering) store.delete(RECOVERY_COOKIE);
  return { ok: true, message: "تم تحديث كلمة المرور بنجاح." };
}

export async function changeEmailAction(formData: FormData): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, error: "انتهت الجلسة. سجّل الدخول مجددًا." };

  const email = ((formData.get("email") as string) ?? "").trim().toLowerCase();
  const current = (formData.get("current_password") as string) ?? "";

  if (!EMAIL_RE.test(email)) return { ok: false, error: "أدخل بريدًا إلكترونيًا صحيحًا." };
  if (email === user.email.toLowerCase())
    return { ok: false, error: "هذا هو بريد الدخول الحالي بالفعل." };
  if (!current) return { ok: false, error: "أدخل كلمة المرور الحالية للتأكيد." };
  if (!(await verifyPassword(user.email, current))) {
    return { ok: false, error: "كلمة المرور الحالية غير صحيحة." };
  }
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    return { ok: false, error: "مفتاح الخدمة SUPABASE_SERVICE_ROLE_KEY غير مُعدّ على الخادم." };
  }

  // تغيير مباشر ومؤكَّد عبر صلاحية الخدمة (المدير تحقّق بكلمة المرور)
  const svc = await createServiceClient();
  const { error } = await svc.auth.admin.updateUserById(user.id, {
    email,
    email_confirm: true,
  });
  if (error) return { ok: false, error: authErrorMessage(error) };

  // تحديث الجلسة الحالية لتعكس البريد الجديد
  await supabase.auth.refreshSession().catch(() => {});
  revalidatePath("/admin", "layout");
  return { ok: true, message: `تم تغيير بريد الدخول إلى ${email}. استخدمه في المرة القادمة.` };
}
