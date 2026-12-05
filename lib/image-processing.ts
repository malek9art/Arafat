import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { VARIANT_WIDTHS, allStoragePaths, variantPath } from "./image-variants";

const BUCKET = "images";

/**
 * تحسين صورة ورفعها مع نسخ WebP متجاوبة.
 * - تطبيق اتجاه EXIF ثم إزالة البيانات الوصفية (الموقع الجغرافي وغيره)
 * - الأصل: JPEG حتى 2400px دون قصّ
 * - نسخ: 640 / 1280 / 1920 بكسل WebP
 * يُرجع المسار (بلاحقة .r.jpg) والأبعاد. عند فشل أي رفع تُحذف الملفات الجزئية.
 */
export async function processAndUploadImage(
  supabase: SupabaseClient,
  input: Buffer,
  basePath: string,
  { maxSize = 2400, quality = 82 }: { maxSize?: number; quality?: number } = {}
): Promise<{ path: string; width: number | null; height: number | null }> {
  const sharp = (await import("sharp")).default;

  const original = await sharp(input, { failOn: "none" })
    .rotate()
    .resize({ width: maxSize, height: maxSize, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality, progressive: true, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  const path = `${basePath}.r.jpg`;
  const { width, height } = original.info;

  // ترميز النسخ بالتوازي
  const variants = await Promise.all(
    VARIANT_WIDTHS.map(async (w) => ({
      path: variantPath(path, w),
      // النسخة بعرض w (يطابق واصف srcset)، دون تكبير الصور الصغيرة
      body: await sharp(original.data)
        .resize({ width: Math.min(w, width), withoutEnlargement: true })
        .webp({ quality: w <= 640 ? 70 : 74 })
        .toBuffer(),
      type: "image/webp",
    }))
  );
  const files = [{ path, body: original.data, type: "image/jpeg" }, ...variants];

  // رفع كل الملفات بالتوازي؛ عند فشل أيٍّ منها نحذف ما رُفع
  const results = await Promise.all(
    files.map((f) =>
      supabase.storage
        .from(BUCKET)
        .upload(f.path, f.body, { contentType: f.type, cacheControl: "31536000", upsert: false })
        .then(({ error }) => ({ path: f.path, error }))
    )
  );
  const failed = results.find((r) => r.error);
  if (failed) {
    const ok = results.filter((r) => !r.error).map((r) => r.path);
    if (ok.length) await supabase.storage.from(BUCKET).remove(ok);
    throw new Error(failed.error!.message);
  }

  return { path, width: width ?? null, height: height ?? null };
}

/** حذف صورة وكل نسخها من التخزين (لا يُلقي خطأ) */
export async function removeStoredImages(supabase: SupabaseClient, paths: (string | null | undefined)[]) {
  const all = paths.filter(Boolean).flatMap((p) => allStoragePaths(p as string));
  if (all.length === 0) return;
  // Supabase يقبل حتى 1000 مسار في الطلب
  for (let i = 0; i < all.length; i += 900) {
    const { error } = await supabase.storage.from(BUCKET).remove(all.slice(i, i + 900));
    if (error) console.error("storage remove failed:", error.message);
  }
}
