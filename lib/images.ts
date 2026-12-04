/**
 * أدوات توليد روابط الصور من Supabase Storage مع تحسين الأداء
 * عبر تحويلات (Transforms) دون الحاجة إلى إعادة رفع:
 * - أبعاد متجاوبة (responsive widths)
 * - صيغ حديثة (WebP / AVIF) عند توفّر الدعم
 * - جودة مضبوطة
 */

const BUCKET = "images";

type ImageFormat = "webp" | "avif" | "auto";

export function imageUrl(
  storagePath: string,
  options: {
    width?: number;
    quality?: number;
    format?: ImageFormat;
  } = {}
): string {
  if (!storagePath) return "";
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${storagePath}`
    : `/storage/v1/object/public/${BUCKET}/${storagePath}`;

  const { width, quality, format } = options;
  if (!width && !quality && !format) return base;

  const params = new URLSearchParams();
  if (width) params.set("width", String(width));
  if (quality) params.set("quality", String(quality));
  if (format && format !== "auto") params.set("format", format);
  return `${base}?${params.toString()}`;
}

/** مجموعة مصادر لصورة متجاوبة (srcset) مع أبعاد ذروة وصيغة حديثة */
export function imageSrcSet(
  storagePath: string,
  options: { format?: ImageFormat; quality?: number } = {}
): string {
  if (!storagePath) return "";
  const { format = "webp", quality = 70 } = options;
  return [400, 600, 900, 1200, 1600, 2000]
    .map((w) => `${imageUrl(storagePath, { width: w, quality, format })} ${w}w`)
    .join(", ");
}

/** حجم مقترح للصورة المعروضة في البطاقات */
export function cardImageUrl(
  storagePath: string,
  width = 800,
  format: ImageFormat = "webp"
) {
  return imageUrl(storagePath, { width, quality: 72, format });
}

/** رابط عالي الجودة للنافذة المضيئة Lightbox */
export function fullImageUrl(storagePath: string) {
  return imageUrl(storagePath, { width: 1800, quality: 78, format: "webp" });
}

/** نسبة العرض إلى الارتفاع من القيم المخزنة */
export function aspectRatio(
  width: number | null,
  height: number | null
): string {
  if (!width || !height) return "4 / 5";
  return `${width} / ${height}`;
}

/** رابط الصورة الشخصية للمصور (مع صورة افتراضية محلية عند عدم الرفع) */
export function portraitUrl(portraitPath: string | null | undefined): string {
  if (portraitPath) {
    return `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/images/${portraitPath}`;
  }
  return "/images/portrait.jpg";
}
