import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";

import type { Profile } from "./types";
import { createClient, isSupabaseConfigured } from "./supabase/server";

/**
 * التحقق من أن الطلب يأتي من المستخدم الإداري المخول،
 * وإرجاع بيانات profile. في حال عدم التصريح يتم إعادة التوجيه
 * إلى صفحة تسجيل الدخول.
 */
export const requireAdmin = cache(async function requireAdmin(): Promise<Profile> {
  if (!isSupabaseConfigured) {
    // Supabase غير مُعدّ — توجيه إلى تسجيل الدخول حيث تظهر رسالة واضحة
    redirect("/admin/login?not-configured=1");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data || (data as Profile).role !== "admin") {
    // حساب مسجّل لكنه غير مُخوّل — رسالة واضحة بدل حلقة توجيه
    redirect("/admin/login?error=forbidden");
  }

  return data as Profile;
});

/** المستخدم الحالي (للمعلومات مثل البريد) — بعد التحقق من الصلاحية */
export const getAdminUser = cache(async function getAdminUser() {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  return user;
});
