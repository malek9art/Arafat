"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createServiceClient, getRequestMeta } from "../supabase/server";
import { revalidatePublic } from "../revalidate";
import { processAndUploadImage, removeStoredImages } from "../image-processing";
import { requireAdmin } from "../auth";
import { projectSchema, imageMetaSchema, describeValidationError } from "../validation";
import { slugify } from "../utils";
import type { ProjectInput } from "../validation";

/* ------------------------------------------------------------------
 * إدارة المشاريع
 * ------------------------------------------------------------------ */

type ActionResult = { ok: true } | { ok: false; error: string; field?: string };

const PROJECT_FIELD_LABELS: Record<string, string> = {
  title: "عنوان المشروع",
  slug: "الرابط",
  description: "الوصف",
  category_id: "التصنيف",
  project_date: "تاريخ المشروع",
  status: "الحالة",
  sort_order: "الترتيب",
};

const IMAGE_FIELD_LABELS: Record<string, string> = {
  title: "عنوان الصورة",
  description: "وصف الصورة",
  alt_text: "النص البديل",
};

export async function createProject(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = projectSchema.safeParse({
    ...raw,
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });
  if (!parsed.success) return { ok: false, ...describeValidationError(parsed.error, PROJECT_FIELD_LABELS) };
  const input = parsed.data as ProjectInput;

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
  if (error) {
    console.error("createProject failed:", error.message);
    return { ok: false, error: "تعذّر إنشاء المشروع. حاول مرة أخرى." };
  }

  revalidatePath("/admin/projects");
  revalidatePublic();
  redirect("/admin/projects");
}

export async function updateProject(projectId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = projectSchema.safeParse({
    ...raw,
    sort_order: raw.sort_order ? Number(raw.sort_order) : 0,
  });
  if (!parsed.success) return { ok: false, ...describeValidationError(parsed.error, PROJECT_FIELD_LABELS) };
  const input = parsed.data as ProjectInput;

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
  if (error) {
    console.error("updateProject failed:", error.message);
    return { ok: false, error: "تعذّر حفظ المشروع. حاول مرة أخرى." };
  }

  revalidatePath("/admin/projects");
  revalidatePublic();
  redirect(`/admin/projects/${projectId}`);
}

export async function deleteProject(projectId: string) {
  await requireAdmin();
  const supabase = await createServiceClient();
  // جمع مسارات الصور قبل الحذف (السجلات تُحذف تلقائيًا بالتتابع، أما الملفات فلا)
  const { data: imgs } = await supabase
    .from("images")
    .select("storage_path")
    .eq("project_id", projectId);
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);
  if (error) throw new Error(`حذف المشروع فشل: ${error.message}`);
  await removeStoredImages(supabase, (imgs ?? []).map((i) => i.storage_path as string));
  await pruneHeroImages(supabase, (imgs ?? []).map((i) => i.storage_path as string));
  revalidatePath("/admin/projects");
  revalidatePath("/admin/images");
  revalidatePublic();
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
  revalidatePublic();
  return next;
}

/* ------------------------------------------------------------------
 * إدارة الصور (رفع مع تحسين تلقائي + ترتيب + حذف)
 * ------------------------------------------------------------------ */

const MAX_FILE_SIZE = 12 * 1024 * 1024; // 12 ميجابايت
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** رفع صور إلى مشروع مع تحسين تلقائي ونسخ متجاوبة.
 *  الواجهة ترسل صورة واحدة في كل طلب (بعد ضغطها في المتصفح) لتجنّب حدود حجم الطلب. */
export async function uploadProjectImages(
  projectId: string,
  formData: FormData
): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
  await requireAdmin();
  const files = (formData.getAll("files") as File[]).filter((f) => f instanceof File && f.size > 0);
  if (files.length === 0) return { ok: false, error: "لم يتم اختيار أي صورة." };

  const supabase = await createServiceClient();

  const { data: project } = await supabase
    .from("projects")
    .select("id, cover_image_path")
    .eq("id", projectId)
    .maybeSingle();
  if (!project) return { ok: false, error: "المشروع غير موجود." };

  // آخر ترتيب حالي حتى تُضاف الصور الجديدة في النهاية
  const { data: last } = await supabase
    .from("images")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  let order = (last?.sort_order ?? -1) + 1;

  let coverPath = project.cover_image_path as string | null;
  let count = 0;

  for (const file of files.slice(0, 20)) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { ok: false, error: `نوع الملف غير مدعوم: ${file.name} (المسموح JPG وPNG وWebP).` };
    }
    if (file.size > MAX_FILE_SIZE) {
      return { ok: false, error: `الصورة أكبر من 12 ميجابايت: ${file.name}` };
    }

    let stored: { path: string; width: number | null; height: number | null };
    try {
      const base = `${projectId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      stored = await processAndUploadImage(supabase, Buffer.from(await file.arrayBuffer()), base);
    } catch (e) {
      console.error("image upload failed:", (e as Error).message);
      return { ok: false, error: `تعذّر تجهيز أو رفع الصورة: ${file.name}` };
    }

    const { error: insError } = await supabase.from("images").insert({
      project_id: projectId,
      storage_path: stored.path,
      original_name: file.name.slice(0, 200),
      width: stored.width,
      height: stored.height,
      sort_order: order++,
    });
    if (insError) {
      await removeStoredImages(supabase, [stored.path]);
      console.error("images insert failed:", insError.message);
      return { ok: false, error: `تعذّر حفظ بيانات الصورة: ${file.name}` };
    }

    // أول صورة في مشروع بلا غلاف تصبح غلافه تلقائيًا
    if (!coverPath) {
      coverPath = stored.path;
      await supabase.from("projects").update({ cover_image_path: coverPath }).eq("id", projectId);
    }
    count++;
  }

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/images");
  revalidatePublic();
  return { ok: true, count };
}

export async function updateImageMeta(imageId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = imageMetaSchema.safeParse({
    id: imageId,
    title: (formData.get("title") as string) ?? "",
    description: (formData.get("description") as string) ?? "",
    alt_text: (formData.get("alt_text") as string) ?? "",
  });
  if (!parsed.success) return { ok: false, ...describeValidationError(parsed.error, IMAGE_FIELD_LABELS) };
  const input = parsed.data;

  const supabase = await createServiceClient();
  const { error } = await supabase
    .from("images")
    .update({
      title: input.title || null,
      description: input.description || null,
      alt_text: input.alt_text || null,
    })
    .eq("id", input.id);
  if (error) {
    console.error("updateImageMeta failed:", error.message);
    return { ok: false, error: "تعذّر حفظ بيانات الصورة. حاول مرة أخرى." };
  }
  revalidatePath("/admin/images");
  revalidatePath(`/admin/projects`);
  revalidatePublic();
  return { ok: true };
}

export async function deleteImage(imageId: string, storagePath: string) {
  await requireAdmin();
  const supabase = await createServiceClient();

  // المسار الموثوق من قاعدة البيانات (لا نعتمد على ما يرسله المتصفح)
  const { data: img } = await supabase
    .from("images")
    .select("project_id, storage_path")
    .eq("id", imageId)
    .maybeSingle();
  const path = (img?.storage_path as string | undefined) ?? storagePath;

  const { error: metaError } = await supabase
    .from("images")
    .delete()
    .eq("id", imageId);
  if (metaError) throw new Error(`حذف الصورة فشل: ${metaError.message}`);

  await removeStoredImages(supabase, [path]);

  // إن كانت غلاف المشروع: نختار الصورة التالية غلافًا أو نُفرغه
  if (img?.project_id && path) {
    const { data: project } = await supabase
      .from("projects")
      .select("cover_image_path")
      .eq("id", img.project_id)
      .maybeSingle();
    if (project?.cover_image_path === path) {
      const { data: next } = await supabase
        .from("images")
        .select("storage_path")
        .eq("project_id", img.project_id)
        .order("sort_order", { ascending: true })
        .limit(1)
        .maybeSingle();
      await supabase
        .from("projects")
        .update({ cover_image_path: next?.storage_path ?? null })
        .eq("id", img.project_id);
    }
  }
  if (path) await pruneHeroImages(supabase, [path]);

  revalidatePath("/admin/images");
  revalidatePath("/admin/projects");
  if (img?.project_id) revalidatePath(`/admin/projects/${img.project_id}`);
  revalidatePublic();
}

/** إزالة صور محذوفة من قائمة صور الواجهة في إعدادات الموقع */
async function pruneHeroImages(
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
  removed: string[]
) {
  if (removed.length === 0) return;
  const { data: profiles } = await supabase.from("profiles").select("id, hero_images");
  for (const p of profiles ?? []) {
    const list = (p.hero_images ?? []) as string[];
    const kept = list.filter((x) => !removed.includes(x));
    if (kept.length !== list.length) {
      await supabase.from("profiles").update({ hero_images: kept }).eq("id", p.id);
    }
  }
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
  revalidatePublic();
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
  revalidatePath("/admin/projects");
  revalidatePublic();
}

/** تسجيل نشاط الطلب (للإحصائيات والحماية) */
export async function logRequestMeta() {
  return getRequestMeta();
}
