import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies, headers } from "next/headers";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL) && Boolean(SUPABASE_ANON_KEY);

/**
 * عميل Supabase للاستخدام داخل Server Components وServer Actions
 * (يعمل بالـ anon key مع الـ cookies، ويلائم جلسات Auth).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // تم تجاهل الأخطاء عند الكتابة في Server Actions
        }
      },
    },
  });
}

/**
 * عميل بصلاحيات الخدمة (Service Role) — للاستخدام فقط داخل الخادم
 * (Server Actions / Scripts). لا يُكشف أبدًا في واجهة المتصفح.
 */
export async function createServiceClient() {
  const { createClient: createSvc } = await import("@supabase/supabase-js");
  return createSvc(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

/** قراءة بيانات headers مفيدة لتسجيل الطلبات (مثل User-Agent) */
export async function getRequestMeta() {
  const store = await headers();
  const ua = store.get("user-agent") ?? null;
  const ip =
    store.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    store.get("x-real-ip") ??
    null;
  return { ip, userAgent: ua };
}
