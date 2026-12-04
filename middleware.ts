import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** مسارات إدارية متاحة دون جلسة (الدخول + رابط استعادة كلمة المرور) */
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/auth/callback"];

/**
 * حماية المسارات الإدارية + تحديث جلسة Supabase.
 *
 * - يقرأ ويكتب الكوكيز عبر الطلب/الاستجابة (النمط الموصى به في @supabase/ssr)
 *   حتى تُجدَّد رموز الجلسة تلقائيًا ولا يُسجَّل خروج المدير بعد ساعة.
 * - بدون جلسة ← توجيه إلى /admin/login?next=…
 * - مدير مسجّل يفتح صفحة الدخول ← توجيه مباشر إلى لوحة التحكم.
 * - التحقق النهائي من الدور (admin) يتم في requireAdmin على الخادم.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Supabase غير مُعدّ — السماح بالوصول لتظهر رسالة واضحة من الخادم
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request: req });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return req.cookies.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options: CookieOptions }[]
      ) {
        for (const { name, value } of cookiesToSet) {
          req.cookies.set(name, value);
        }
        response = NextResponse.next({ request: req });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublic = PUBLIC_ADMIN_PATHS.includes(pathname);

  // نقل الكوكيز المحدَّثة إلى أي استجابة توجيه
  const redirectTo = (url: URL) => {
    const res = NextResponse.redirect(url);
    for (const c of response.cookies.getAll()) res.cookies.set(c);
    return res;
  };

  if (!user && !isPublic) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", pathname + search);
    return redirectTo(loginUrl);
  }

  // مستخدم مسجّل على صفحة الدخول: نوجّهه للوحة فقط إن كان مديرًا
  // (تجنّب حلقة توجيه لحساب غير مُخوّل)
  if (user && pathname === "/admin/login" && !req.nextUrl.searchParams.has("error")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role === "admin") {
      const next = req.nextUrl.searchParams.get("next") ?? "/admin";
      const target = req.nextUrl.clone();
      target.search = "";
      target.pathname = next.startsWith("/admin") && !next.startsWith("/admin/login") ? next.split("?")[0] : "/admin";
      return redirectTo(target);
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
