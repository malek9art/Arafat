"use server";

import { revalidatePath } from "next/cache";

import { createServiceClient } from "../supabase/server";
import { revalidatePublic } from "../revalidate";
import { processAndUploadImage, removeStoredImages } from "../image-processing";
import { requireAdmin } from "../auth";
import {
  categorySchema,
  describeValidationError,
  profileSchema,
  socialSchema,
  type ProfileInput,
} from "../validation";
import { slugify } from "../utils";
import { dicts, type Locale, type SiteTexts } from "../i18n-dict";
import { SITE_TEXT_KEYS, SITE_TEXT_MAX } from "../site-texts";
import {
  SOCIAL_PLATFORMS,
  buildSocialUrl,
  isPlatformKey,
  urlMatchesPlatform,
  type SocialPlatformKey,
} from "../social";

/* ------------------------------------------------------------------
 * إعدادات الموقع / بيانات المصور
 * ------------------------------------------------------------------ */

export async function updateProfile(
  formData: FormData
): Promise<{ ok: true } | { ok: false; error: string; field?: string }> {
  const profile = await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const services = parseList(raw.services, { stripBullets: true });
  const experience = parseList(raw.experience, { stripBullets: true });
  const heroImages = parseList(raw.hero_images);

  // واتساب: يقبل رقمًا (05… أو +966…) أو رابطًا كاملًا
  const whatsappRaw = String(raw.whatsapp_url ?? "").trim();
  const whatsapp = whatsappRaw ? buildSocialUrl("whatsapp", whatsappRaw) : "";

  const parsed = profileSchema.safeParse({
    full_name: raw.full_name,
    professional_title: raw.professional_title,
    tagline: raw.tagline ?? "",
    intro_home: raw.intro_home ?? "",
    bio: raw.bio ?? "",
    philosophy: raw.philosophy ?? "",
    services,
    experience,
    contact_email: raw.contact_email ?? "",
    contact_phone: raw.contact_phone ?? "",
    whatsapp_url: whatsapp,
    hero_title: raw.hero_title ?? "",
    hero_subtitle: raw.hero_subtitle ?? "",
    hero_images: heroImages,
  });
  if (!parsed.success) {
    return { ok: false, ...describeValidationError(parsed.error, PROFILE_FIELD_LABELS) };
  }
  const input = parsed.data as ProfileInput;
  if (input.whatsapp_url && !/^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(input.whatsapp_url)) {
    return { ok: false, error: "رابط واتساب غير صحيح. اكتب الرقم فقط مثل 05XXXXXXXX." };
  }

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name,
      professional_title: input.professional_title,
      tagline: input.tagline || null,
      intro_home: input.intro_home || null,
      bio: input.bio || null,
      philosophy: input.philosophy || null,
      services: input.services,
      experience: input.experience,
      contact_email: input.contact_email || null,
      contact_phone: input.contact_phone || null,
      whatsapp_url: input.whatsapp_url || null,
      hero_title: input.hero_title || null,
      hero_subtitle: input.hero_subtitle || null,
      hero_images: input.hero_images,
    })
    .eq("id", profile.id);
  if (error) {
    console.error("updateProfile failed:", error.message);
    return { ok: false, error: "تعذّر حفظ الإعدادات. حاول مرة أخرى." };
  }

  revalidatePublic();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

const PROFILE_FIELD_LABELS: Record<string, string> = {
  full_name: "الاسم",
  professional_title: "المسمى المهني",
  tagline: "العبارة المختصرة",
  intro_home: "مقدمة الصفحة الرئيسية",
  bio: "النبذة",
  philosophy: "الفلسفة",
  services: "أنواع التصوير",
  experience: "الخبرات والإنجازات",
  contact_email: "البريد الإلكتروني",
  contact_phone: "رقم الهاتف",
  whatsapp_url: "واتساب",
  hero_title: "عنوان الواجهة",
  hero_subtitle: "وصف الواجهة",
  hero_images: "صور الواجهة",
};

/** تحديث الصورة الشخصية من الجهاز مع تحسين تلقائي ونسخ متجاوبة */
export async function updatePortrait(
  formData: FormData
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const profile = await requireAdmin();
  const fileValue = formData.get("portrait");
  const file = fileValue instanceof File ? fileValue : null;
  if (!file || file.size === 0) return { ok: false, error: "لم يتم اختيار صورة." };

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: "نوع الملف غير مدعوم (المسموح JPG وPNG وWebP)." };
  }
  if (file.size > 12 * 1024 * 1024) {
    return { ok: false, error: "حجم الصورة أكبر من 12 ميجابايت." };
  }

  const supabase = await createServiceClient();
  let stored: { path: string };
  try {
    // بدون قصّ: الحفاظ على تركيبة الصورة والوجه كاملين
    stored = await processAndUploadImage(supabase, Buffer.from(await file.arrayBuffer()), `portrait-${Date.now()}`, {
      maxSize: 2000,
      quality: 85,
    });
  } catch (e) {
    console.error("portrait upload failed:", (e as Error).message);
    return { ok: false, error: "تعذّر رفع الصورة الشخصية. حاول مرة أخرى." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ portrait_path: stored.path })
    .eq("id", profile.id);
  if (error) {
    await removeStoredImages(supabase, [stored.path]);
    return { ok: false, error: "تعذّر حفظ الصورة الشخصية." };
  }
  // حذف الصورة السابقة من التخزين
  if (profile.portrait_path && profile.portrait_path !== stored.path) {
    await removeStoredImages(supabase, [profile.portrait_path]);
  }

  revalidatePublic();
  revalidatePath("/admin/content");
  return { ok: true, path: stored.path };
}

/* ------------------------------------------------------------------
 * التصنيفات
 * ------------------------------------------------------------------ */

type ActionResult = { ok: true } | { ok: false; error: string; field?: string };

const CATEGORY_FIELD_LABELS: Record<string, string> = {
  name: "اسم التصنيف",
  slug: "الرابط",
  description: "الوصف",
  sort_order: "الترتيب",
};

function categoryDbError(error: { code?: string; message: string }, fallback: string) {
  if (error.code === "23505") return "يوجد تصنيف آخر بنفس الاسم أو الرابط.";
  console.error(fallback, error.message);
  return fallback;
}

export async function createCategory(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
  const parsed = categorySchema.safeParse({
    name: raw.name,
    slug: raw.slug ? raw.slug : slugify(raw.name ?? ""),
    description: raw.description ?? "",
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });
  if (!parsed.success) return { ok: false, ...describeValidationError(parsed.error, CATEGORY_FIELD_LABELS) };
  const input = parsed.data;

  const supabase = await createServiceClient();
  const { error } = await supabase.from("categories").insert({
    name: input.name,
    slug: input.slug,
    description: input.description || null,
    sort_order: input.sort_order ?? 0,
  });
  if (error) return { ok: false, error: categoryDbError(error, "تعذّر إنشاء التصنيف.") };
  revalidatePath("/admin", "layout");
  revalidatePublic();
  return { ok: true };
}

export async function updateCategory(categoryId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
  const parsed = categorySchema.safeParse({
    name: raw.name,
    slug: raw.slug ? raw.slug : slugify(raw.name ?? ""),
    description: raw.description ?? "",
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });
  if (!parsed.success) return { ok: false, ...describeValidationError(parsed.error, CATEGORY_FIELD_LABELS) };
  const input = parsed.data;

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("categories")
    .update({
      name: input.name,
      slug: input.slug,
      description: input.description || null,
      sort_order: input.sort_order ?? 0,
    })
    .eq("id", categoryId);
  if (error) return { ok: false, error: categoryDbError(error, "تعذّر تحديث التصنيف.") };
  revalidatePath("/admin", "layout");
  revalidatePublic();
  return { ok: true };
}

export async function deleteCategory(categoryId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);
  if (error) throw new Error(`حذف التصنيف فشل: ${error.message}`);
  revalidatePath("/admin", "layout");
  revalidatePublic();
}

/** إنشاء تصنيفات الخدمات الأربعة الناقصة (الصفحة الرئيسية تعتمد على هذه المعرّفات) */
export async function ensureServiceCategories(): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  const services = [
    { slug: "events", name: "تصوير الفعاليات", description: "حفلات إطلاق، أمسيات، ومناسبات حيّة." },
    { slug: "bts", name: "تصوير الكواليس", description: "توثيق ما خلف المشهد." },
    { slug: "celebrations", name: "الاحتفالات", description: "أعراس ومناسبات عائلية وخاصة." },
    { slug: "conferences", name: "المؤتمرات", description: "لقاءات وجلسات وضيوف." },
  ];
  const supabase = await createServiceClient();
  const { data: existing } = await supabase.from("categories").select("slug, sort_order");
  const have = new Set((existing ?? []).map((c) => c.slug as string));
  const maxOrder = Math.max(-1, ...(existing ?? []).map((c) => Number(c.sort_order) || 0));
  const missing = services.filter((s) => !have.has(s.slug));
  if (missing.length === 0) return { ok: true };
  const { error } = await supabase
    .from("categories")
    .insert(missing.map((s, i) => ({ ...s, sort_order: maxOrder + 1 + i })));
  if (error) return { ok: false, error: "تعذّر إضافة التصنيفات." };
  revalidatePublic();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/* ------------------------------------------------------------------
 * روابط التواصل الاجتماعي
 * تُرجع { ok, error } بدل رمي الأخطاء حتى تظهر الرسالة للمدير بوضوح
 * (أخطاء Server Actions المرمية تُخفى في الإنتاج).
 * ------------------------------------------------------------------ */

function parseSocial(formData: FormData):
  | { ok: true; platform: SocialPlatformKey; url: string }
  | { ok: false; error: string } {
  const platform = String(formData.get("platform") ?? "").trim().toLowerCase();
  const rawUrl = String(formData.get("url") ?? "").trim();
  if (!isPlatformKey(platform)) return { ok: false, error: "اختر المنصة من القائمة." };
  if (!rawUrl) return { ok: false, error: "أدخل اسم المستخدم أو الرابط." };

  const url = buildSocialUrl(platform, rawUrl);
  const parsed = socialSchema.safeParse({ platform, url, sort_order: 0 });
  if (!parsed.success) return { ok: false, error: "الرابط غير صحيح. تحقّق منه وحاول مجددًا." };
  if (!urlMatchesPlatform(platform, url)) {
    const meta = SOCIAL_PLATFORMS.find((p) => p.key === platform)!;
    return { ok: false, error: `الرابط لا يبدو من ${meta.labelAr}. اكتب اسم المستخدم فقط أو رابطًا من ${meta.hosts[0]}.` };
  }
  return { ok: true, platform, url };
}

function revalidateSocial() {
  revalidatePublic();
  revalidatePath("/admin", "layout");
}

export async function createSocialLink(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const input = parseSocial(formData);
  if (!input.ok) return input;

  const supabase = await createServiceClient();
  const { data: existing } = await supabase
    .from("social_links")
    .select("platform, sort_order")
    .order("sort_order", { ascending: false });

  const meta = SOCIAL_PLATFORMS.find((p) => p.key === input.platform)!;
  if (!meta.multiple && (existing ?? []).some((l) => String(l.platform).toLowerCase() === input.platform)) {
    return { ok: false, error: `${meta.labelAr} مضاف مسبقًا — عدّل الرابط الموجود بدل إضافة رابط جديد.` };
  }
  const nextOrder = ((existing ?? [])[0]?.sort_order ?? -1) + 1;

  const { error } = await supabase.from("social_links").insert({
    platform: input.platform,
    url: input.url,
    sort_order: nextOrder,
  });
  if (error) return { ok: false, error: "تعذّر حفظ الرابط. حاول مرة أخرى." };
  revalidateSocial();
  return { ok: true };
}

export async function updateSocialLink(linkId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const input = parseSocial(formData);
  if (!input.ok) return input;

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("social_links")
    .update({ platform: input.platform, url: input.url })
    .eq("id", linkId);
  if (error) return { ok: false, error: "تعذّر تحديث الرابط. حاول مرة أخرى." };
  revalidateSocial();
  return { ok: true };
}

export async function deleteSocialLink(linkId: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase.from("social_links").delete().eq("id", linkId);
  if (error) return { ok: false, error: "تعذّر حذف الرابط." };
  revalidateSocial();
  return { ok: true };
}

/** تحريك رابط للأعلى/الأسفل في ترتيب العرض */
export async function moveSocialLink(linkId: string, direction: "up" | "down"): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("social_links")
    .select("id, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error || !data) return { ok: false, error: "تعذّر تغيير الترتيب." };

  const ids = data.map((l) => l.id as string);
  const i = ids.indexOf(linkId);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
  [ids[i], ids[j]] = [ids[j], ids[i]];

  const results = await Promise.all(
    ids.map((id, index) => supabase.from("social_links").update({ sort_order: index }).eq("id", id))
  );
  if (results.some((r) => r.error)) return { ok: false, error: "تعذّر تغيير الترتيب." };
  revalidateSocial();
  return { ok: true };
}

/* ------------------------------------------------------------------
 * الأدوات
 * ------------------------------------------------------------------ */

function parseList(value: unknown, { stripBullets = false } = {}): string[] {
  if (Array.isArray(value)) return value as string[];
  if (typeof value === "string") {
    return value
      .split("\n")
      // إزالة رموز التعداد التي يكتبها المستخدم (· • - *)؛ الموقع يضيف علامته الخاصة
      .map((v) => (stripBullets ? v.trim().replace(/^[·•▪●◦\-–—*]+\s*/, "") : v).trim())
      .filter(Boolean);
  }
  return [];
}

/* ------------------------------------------------------------------
 * نصوص الموقع (عناوين الأقسام والأزرار والرسائل)
 * تُحفظ فقط القيم المختلفة عن الافتراضية، فيبقى أي تحسين مستقبلي
 * للنصوص الافتراضية ساريًا على ما لم يُعدَّل.
 * ------------------------------------------------------------------ */
export async function updateSiteTexts(
  payload: Partial<Record<Locale, Record<string, string>>>
): Promise<{ ok: true; saved: SiteTexts } | { ok: false; error: string; key?: string }> {
  const profile = await requireAdmin();

  const saved: SiteTexts = {};
  for (const locale of ["ar", "en"] as const) {
    const input = payload?.[locale];
    if (!input || typeof input !== "object") continue;
    const out: Record<string, string> = {};
    for (const [key, raw] of Object.entries(input)) {
      if (!SITE_TEXT_KEYS.has(key) || typeof raw !== "string") continue;
      const value = raw.replace(/\r\n/g, "\n").trim();
      if (value.length > SITE_TEXT_MAX) {
        return {
          ok: false,
          key,
          error: `النص طويل جدًا (${value.length} حرفًا) — الحد الأقصى ${SITE_TEXT_MAX} حرف.`,
        };
      }
      // فارغ أو مطابق للافتراضي ← لا حاجة لحفظه (يُستخدم الافتراضي)
      if (!value || value === dicts[locale][key]) continue;
      out[key] = value;
    }
    if (Object.keys(out).length) saved[locale] = out;
  }

  const supabase = await createServiceClient();
  const { error } = await supabase.from("profiles").update({ site_texts: saved }).eq("id", profile.id);
  if (error) {
    console.error("updateSiteTexts failed:", error.message);
    if (/site_texts/.test(error.message)) {
      return { ok: false, error: "قاعدة البيانات تحتاج تحديثًا (الترحيلة 007). تواصل مع المطوّر." };
    }
    return { ok: false, error: "تعذّر حفظ النصوص. حاول مرة أخرى." };
  }

  revalidatePublic();
  revalidatePath("/admin", "layout");
  return { ok: true, saved };
}
