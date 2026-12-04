"use server";

import { revalidatePath } from "next/cache";

import { createServiceClient } from "../supabase/server";
import { requireAdmin } from "../auth";
import {
  categorySchema,
  profileSchema,
  socialSchema,
  type ProfileInput,
} from "../validation";
import { slugify } from "../utils";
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

export async function updateProfile(formData: FormData) {
  const profile = await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const services = parseList(raw.services);
  const experience = parseList(raw.experience);
  const heroImages = parseList(raw.hero_images);

  const input = profileSchema.parse({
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
    whatsapp_url: raw.whatsapp_url ?? "",
    hero_title: raw.hero_title ?? "",
    hero_subtitle: raw.hero_subtitle ?? "",
    hero_images: heroImages,
  }) as ProfileInput;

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
  if (error) throw new Error(`تحديث إعدادات الموقع فشل: ${error.message}`);

  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/admin/content");
}

/** تحديث الصورة الشخصية من الجهاز مع تحسين تلقائي */
export async function updatePortrait(formData: FormData) {
  const profile = await requireAdmin();
  const fileValue = formData.get("portrait");
  const file = fileValue instanceof File ? fileValue : null;
  if (!file) throw new Error("لم يتم اختيار صورة");

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (!allowed.includes(file.type)) {
    throw new Error("نوع الملف غير مدعوم");
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error("حجم الصورة أكبر من 12 ميجابايت");
  }

  const sharp = (await import("sharp")).default;
  const optimized = await sharp(Buffer.from(await file.arrayBuffer()))
    .rotate() // تطبيق اتجاه EXIF
    // بدون قصّ: الحفاظ على تركيبة الصورة والوجه كاملين
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85, progressive: true })
    .toBuffer();

  const storagePath = `portrait-${Date.now()}.jpg`;
  const supabase = await createServiceClient();
  const { error: upError } = await supabase.storage
    .from("images")
    .upload(storagePath, optimized, { contentType: "image/jpeg" });
  if (upError) throw new Error(`رفع الصورة الشخصية فشل: ${upError.message}`);

  const { error } = await supabase
    .from("profiles")
    .update({ portrait_path: storagePath })
    .eq("id", profile.id);
  if (error) throw new Error(`تحديث الصورة الشخصية فشل: ${error.message}`);

  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/admin/content");
  return storagePath;
}

/* ------------------------------------------------------------------
 * التصنيفات
 * ------------------------------------------------------------------ */

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
  const input = categorySchema.parse({
    name: raw.name,
    slug: raw.slug ? raw.slug : slugify(raw.name),
    description: raw.description ?? "",
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });

  const supabase = await createServiceClient();
  const { error } = await supabase.from("categories").insert({
    name: input.name,
    slug: input.slug,
    description: input.description || null,
    sort_order: input.sort_order ?? 0,
  });
  if (error) throw new Error(`إنشاء التصنيف فشل: ${error.message}`);
  revalidatePath("/portfolio");
  revalidatePath("/admin/content");
  revalidatePath("/");
}

export async function updateCategory(categoryId: string, formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
  const input = categorySchema.parse({
    name: raw.name,
    slug: raw.slug ? raw.slug : slugify(raw.name),
    description: raw.description ?? "",
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });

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
  if (error) throw new Error(`تحديث التصنيف فشل: ${error.message}`);
  revalidatePath("/portfolio");
  revalidatePath("/admin/content");
  revalidatePath("/");
}

export async function deleteCategory(categoryId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);
  if (error) throw new Error(`حذف التصنيف فشل: ${error.message}`);
  revalidatePath("/portfolio");
  revalidatePath("/admin/content");
  revalidatePath("/");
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
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  return { ok: true };
}

/* ------------------------------------------------------------------
 * روابط التواصل الاجتماعي
 * تُرجع { ok, error } بدل رمي الأخطاء حتى تظهر الرسالة للمدير بوضوح
 * (أخطاء Server Actions المرمية تُخفى في الإنتاج).
 * ------------------------------------------------------------------ */

type ActionResult = { ok: true } | { ok: false; error: string };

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
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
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

function parseList(value: unknown): string[] {
  if (Array.isArray(value)) return value as string[];
  if (typeof value === "string") {
    return value
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}
