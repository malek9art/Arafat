import { NextResponse, type NextRequest } from "next/server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * حماية المسارات الإدارية: إعادة التوجيه إلى تسجيل الدخول
 * عند عدم وجود جلسة صالحة (استثناء صفحة تسجيل الدخول نفسها).
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // صفحة تسجيل الدخول متاحة للجميع
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Supabase غير مُعدّ — السماح بالوصول ليظهر رسالة واضحة من الخادم
  if (!isSupabaseConfigured) {
    return NextResponse.next();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
