/**
 * أدوات توليد روابط الصور من Supabase Storage مع تحسين الأداء
 * عبر تحويلات (Transforms) دون الحاجة إلى إعادة رفع.
 */

const BUCKET = "images";

export function imageUrl(
  storagePath: string,
  options: { width?: number; quality?: number } = {}
): string {
  if (!storagePath) return "";
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${storagePath}`
    : `/storage/v1/object/public/${BUCKET}/${storagePath}`;
  if (!options.width && !options.quality) return base;

  const params = new URLSearchParams();
  if (options.width) params.set("width", String(options.width));
  if (options.quality) params.set("quality", String(options.quality));
  return `${base}?${params.toString()}`;
}

/** مجموعة مصادر لصورة متجاوبة (srcset) مع أبعاد ذروة */
export function imageSrcSet(storagePath: string): string {
  if (!storagePath) return "";
  return [600, 900, 1200, 1800]
    .map((w) => `${imageUrl(storagePath, { width: w })} ${w}w`)
    .join(", ");
}

/** حجم مقترح للصورة المعروضة في البطاقات */
export function cardImageUrl(storagePath: string, width = 800) {
  return imageUrl(storagePath, { width, quality: 70 });
}

/** رابط عالي الجودة للنافذة المضيئة Lightbox */
export function fullImageUrl(storagePath: string) {
  return imageUrl(storagePath, { width: 1800, quality: 75 });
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
