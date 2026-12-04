/**
 * تصغير/ضغط الصور في المتصفح قبل رفعها.
 * السبب: Server Actions على Vercel محدودة بحجم الطلب (~4.5MB)، وصور الكاميرا
 * غالبًا أكبر. نصغّر الأبعاد إلى 2400px كحد أقصى (دون قصّ — تُحفظ التركيبة
 * كاملة) ونحوّل إلى JPEG. الخادم يعيد التحسين بـ sharp بعد ذلك.
 */

const TARGET_BYTES = 3.5 * 1024 * 1024;

export async function compressImageForUpload(
  file: File,
  maxDimension = 2400
): Promise<File> {
  // ملفات صغيرة بصيغة مدعومة: لا حاجة للمعالجة
  if (file.size <= 1.5 * 1024 * 1024 && /^image\/(jpeg|png|webp)$/.test(file.type)) {
    return file;
  }
  if (typeof window === "undefined" || typeof createImageBitmap !== "function") return file;

  let bitmap: ImageBitmap;
  try {
    // imageOrientation يطبّق اتجاه EXIF حتى لا تنقلب صور الجوال
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  } catch {
    return file; // صيغة لا يفكّها المتصفح — يتولاها الخادم إن أمكن
  }

  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let quality = 0.88;
  let blob: Blob | null = null;
  for (let i = 0; i < 4; i++) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob || blob.size <= TARGET_BYTES) break;
    quality -= 0.12;
  }
  if (!blob) return file;

  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg", lastModified: Date.now() });
}

/** رسالة خطأ مفهومة من Server Action (رسائل الإنتاج العامة تُستبدل) */
export function actionErrorMessage(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : "";
  if (!msg || /Server Components render|digest|omitted in production|Body exceeded|Failed to fetch|unexpected response/i.test(msg)) {
    return fallback;
  }
  return msg;
}
