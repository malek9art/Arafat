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
  await requireAdmin();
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
    .resize({ width: 1400, height: 1400, fit: "cover" })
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

/* ------------------------------------------------------------------
 * الروابط الاجتماعية
 * ------------------------------------------------------------------ */

export async function createSocialLink(formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const input = socialSchema.parse({
    platform: raw.platform,
    url: raw.url,
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });

  const supabase = await createServiceClient();
  const { error } = await supabase.from("social_links").insert({
    platform: input.platform,
    url: input.url,
    sort_order: input.sort_order ?? 0,
  });
  if (error) throw new Error(`إضافة الرابط فشل: ${error.message}`);
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
}

export async function updateSocialLink(linkId: string, formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const input = socialSchema.parse({
    platform: raw.platform,
    url: raw.url,
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("social_links")
    .update({
      platform: input.platform,
      url: input.url,
      sort_order: input.sort_order ?? 0,
    })
    .eq("id", linkId);
  if (error) throw new Error(`تحديث الرابط فشل: ${error.message}`);
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
}

export async function deleteSocialLink(linkId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("social_links")
    .delete()
    .eq("id", linkId);
  if (error) throw new Error(`حذف الرابط فشل: ${error.message}`);
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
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
