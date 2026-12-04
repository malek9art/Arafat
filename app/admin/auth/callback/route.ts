import { NextResponse, type NextRequest } from "next/server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { RECOVERY_COOKIE, RECOVERY_COOKIE_MAX_AGE } from "@/lib/auth-constants";

/**
 * وجهة رابط استعادة كلمة المرور القادم من بريد Supabase.
 * يستبدل الرمز (PKCE code أو token_hash) بجلسة، ثم ينقل المدير
 * إلى صفحة الحساب لتعيين كلمة مرور جديدة.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const nextParam = url.searchParams.get("next") ?? "/admin/account";
  const next =
    nextParam.startsWith("/admin") && !nextParam.startsWith("/admin/login")
      ? nextParam
      : "/admin/account";

  const fail = (reason: string) => {
    const target = url.clone();
    target.pathname = "/admin/login";
    target.search = "";
    target.searchParams.set("error", reason);
    return NextResponse.redirect(target);
  };

  if (!isSupabaseConfigured) return fail("link-expired");

  const supabase = await createClient();
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as "recovery" | "email" | "magiclink",
    });
    ok = !error;
  } else if (url.searchParams.get("error_description")) {
    return fail("link-expired");
  }

  if (!ok) return fail("link-expired");

  const target = url.clone();
  target.pathname = next;
  target.search = "";
  target.searchParams.set("recovery", "1");
  const res = NextResponse.redirect(target);
  res.cookies.set(RECOVERY_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: RECOVERY_COOKIE_MAX_AGE,
  });
  return res;
}
