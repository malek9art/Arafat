"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createServiceClient, getRequestMeta } from "../supabase/server";
import { requireAdmin } from "../auth";
import { projectSchema, imageMetaSchema } from "../validation";
import { slugify } from "../utils";
import type { ProjectInput } from "../validation";

/* ------------------------------------------------------------------
 * إدارة المشاريع
 * ------------------------------------------------------------------ */

export async function createProject(formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const input = projectSchema.parse({
    ...raw,
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  }) as ProjectInput;

  const supabase = await createServiceClient();
  const slug = input.slug ? input.slug : slugify(input.title);

  // ضمان  uniqueness
  const { data: existing } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  const finalSlug = existing
    ? `${slug}-${Date.now().toString(36)}`
    : slug;

  const { error } = await supabase.from("projects").insert({
    title: input.title,
    slug: finalSlug,
    description: input.description || null,
    category_id: input.category_id || null,
    project_date: input.project_date || null,
    status: input.status,
    sort_order: input.sort_order ?? 0,
  });
  if (error) throw new Error(`إنشاء المشروع فشل: ${error.message}`);

  revalidatePath("/");
  revalidatePath("/portfolio");
  redirect("/admin/projects");
}

export async function updateProject(projectId: string, formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const input = projectSchema.parse({
    ...raw,
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  }) as ProjectInput;

  const supabase = await createServiceClient();

  let slug = input.slug ? input.slug : slugify(input.title);
  const { data: clash } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (clash && clash.id !== projectId) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const { error } = await supabase
    .from("projects")
    .update({
      title: input.title,
      slug,
      description: input.description || null,
      category_id: input.category_id || null,
      project_date: input.project_date || null,
      status: input.status,
      sort_order: input.sort_order ?? 0,
    })
    .eq("id", projectId);
  if (error) throw new Error(`تحديث المشروع فشل: ${error.message}`);

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${slug}`);
  revalidatePath("/admin/projects");
  redirect(`/admin/projects/${projectId}`);
}

export async function deleteProject(projectId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);
  if (error) throw new Error(`حذف المشروع فشل: ${error.message}`);
  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
  revalidatePath("/");
}

export async function toggleProjectStatus(projectId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  const { data: project } = await supabase
    .from("projects")
    .select("status")
    .eq("id", projectId)
    .single();
  if (!project) throw new Error("المشروع غير موجود");

  const next = project.status === "published" ? "draft" : "published";
  const { error } = await supabase
    .from("projects")
    .update({ status: next })
    .eq("id", projectId);
  if (error) throw new Error(`تحديث حالة المشروع فشل: ${error.message}`);
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/portfolio");
  revalidatePath("/");
  return next;
}

/* ------------------------------------------------------------------
 * إدارة الصور (رفع مع تحسين تلقائي + ترتيب + حذف)
 * ------------------------------------------------------------------ */

const MAX_FILE_SIZE = 12 * 1024 * 1024; // 12 ميجابايت
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

async function optimizeImage(buffer: Buffer) {
  const sharp = (await import("sharp")).default;
  return sharp(buffer, { failOn: "none" })
    .rotate() // تطبيق اتجاه EXIF قبل إزالة البيانات الوصفية
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, progressive: true })
    .toBuffer();
}

/** رفع صور دفعة واحدة إلى مشروع مع تحسين أبعادها تلقائيًا */
export async function uploadProjectImages(
  projectId: string,
  formData: FormData
) {
  await requireAdmin();
  const files = formData.getAll("files") as File[];
  if (files.length === 0) throw new Error("لم يتم اختيار أي صورة");

  const supabase = await createServiceClient();

  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .maybeSingle();
  if (!project) throw new Error("المشروع غير موجود");

  // أقصى عدد صور في الدفعة
  const list = files.slice(0, 20);
  const created: string[] = [];

  for (const file of list) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(`نوع الملف غير مدعوم: ${file.name}`);
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`الصورة أكبر من المسموح به (12 ميجابايت): ${file.name}`);
    }

    let optimized: Buffer;
    try {
      optimized = await optimizeImage(Buffer.from(await file.arrayBuffer()));
    } catch {
      throw new Error(`تجهيز الصورة فشل: ${file.name}`);
    }

    const ext = "jpg";
    const storagePath = `${projectId}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const { error: upError } = await supabase.storage
      .from("images")
      .upload(storagePath, optimized, {
        contentType: "image/jpeg",
        upsert: false,
      });
    if (upError) throw new Error(`رفع الصورة فشل: ${upError.message}`);

    // استخراج الأبعاد
    let width: number | null = null;
    let height: number | null = null;
    try {
      const sharp = (await import("sharp")).default;
      const meta = await sharp(optimized).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      /* غير ضروري */
    }

    const { data: img, error: insError } = await supabase
      .from("images")
      .insert({
        project_id: projectId,
        storage_path: storagePath,
        original_name: file.name,
        width,
        height,
      })
      .select("id")
      .single();
    if (insError) throw new Error(`حفظ بيانات الصورة فشل: ${insError.message}`);
    created.push(img.id);
  }

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/images");
  revalidatePath("/portfolio");
  return { count: created.length };
}

export async function updateImageMeta(imageId: string, formData: FormData) {
  await requireAdmin();
  const input = imageMetaSchema.parse({
    id: imageId,
    title: (formData.get("title") as string) ?? "",
    description: (formData.get("description") as string) ?? "",
    alt_text: (formData.get("alt_text") as string) ?? "",
  });

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("images")
    .update({
      title: input.title || null,
      description: input.description || null,
      alt_text: input.alt_text || null,
    })
    .eq("id", input.id);
  if (error) throw new Error(`تحديث بيانات الصورة فشل: ${error.message}`);
  revalidatePath("/admin/images");
  revalidatePath(`/admin/projects`);
}

export async function deleteImage(imageId: string, storagePath: string) {
  await requireAdmin();
  const supabase = await createServiceClient();

  const { error: metaError } = await supabase
    .from("images")
    .delete()
    .eq("id", imageId);
  if (metaError) throw new Error(`حذف الصورة فشل: ${metaError.message}`);

  if (storagePath) {
    const { error: delError } = await supabase.storage
      .from("images")
      .remove([storagePath]);
    if (delError) throw new Error(`حذف ملف الصورة فشل: ${delError.message}`);
  }

  revalidatePath("/admin/images");
  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
}

/** إعادة ترتيب الصور بالسحب والإفلات */
export async function reorderImages(
  projectId: string,
  orderedIds: string[]
) {
  await requireAdmin();
  const supabase = await createServiceClient();

  await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("images")
        .update({ sort_order: index })
        .eq("id", id)
        .eq("project_id", projectId)
    )
  );

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath(`/portfolio`);
}

/** تحديد صورة الغلاف للمشروع */
export async function setCoverImage(projectId: string, imageId: string | null) {
  await requireAdmin();
  const supabase = await createServiceClient();

  let coverPath: string | null = null;
  if (imageId) {
    const { data } = await supabase
      .from("images")
      .select("storage_path")
      .eq("id", imageId)
      .maybeSingle();
    coverPath = data?.storage_path ?? null;
  }

  const { error } = await supabase
    .from("projects")
    .update({ cover_image_path: coverPath })
    .eq("id", projectId);
  if (error) throw new Error(`تحديد صورة الغلاف فشل: ${error.message}`);

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/portfolio");
  revalidatePath("/");
}

/** تسجيل نشاط الطلب (للإحصائيات والحماية) */
export async function logRequestMeta() {
  return getRequestMeta();
}
