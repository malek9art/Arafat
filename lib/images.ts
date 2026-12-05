/**
 * أدوات توليد روابط الصور من Supabase Storage.
 *
 * Supabase (الخطة المجانية) لا يدعم تحويل الصور عند الطلب، والمعاملات
 * `?width=` على مسار `/object/public/` تُتجاهل — أي أن الزائر كان يحمّل
 * الصورة الأصلية (2400px) في كل بطاقة. لذلك تُولَّد نسخ أصغر بصيغة WebP
 * لحظة الرفع (انظر lib/image-variants.ts)، وتختار هذه الدوال النسخة الأنسب.
 *
 * الصور التي لها نسخ متعددة يُميّزها اللاحق `.r.jpg` في مسارها:
 *   <project>/<id>.r.jpg        ← الأصل (حتى 2400px، JPEG)
 *   <project>/<id>.r.640.webp   ← بطاقات صغيرة وجوال
 *   <project>/<id>.r.1280.webp  ← بطاقات كبيرة وشاشات عالية الكثافة
 *   <project>/<id>.r.1920.webp  ← العرض بملء الشاشة (Lightbox) والواجهة
 * الصور القديمة (بدون اللاحق) تُعرض كما هي.
 */

import { VARIANT_WIDTHS, hasVariants, variantPath } from "./image-variants";

const BUCKET = "images";

type ImageFormat = "webp" | "avif" | "auto";

function publicUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}

/** أصغر نسخة تغطي العرض المطلوب (أو الأصل إن كان أكبر من كل النسخ) */
function pickPath(storagePath: string, width?: number): string {
  if (!width || !hasVariants(storagePath)) return storagePath;
  const w = VARIANT_WIDTHS.find((v) => v >= width);
  return w ? variantPath(storagePath, w) : storagePath;
}

export function imageUrl(
  storagePath: string,
  options: { width?: number; quality?: number; format?: ImageFormat } = {}
): string {
  if (!storagePath) return "";
  return publicUrl(pickPath(storagePath, options.width));
}

/** مجموعة مصادر لصورة متجاوبة (srcset) — فارغة للصور القديمة بلا نسخ */
export function imageSrcSet(
  storagePath: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _options: { format?: ImageFormat; quality?: number } = {}
): string | undefined {
  if (!storagePath || !hasVariants(storagePath)) return undefined;
  return VARIANT_WIDTHS.map((w) => `${publicUrl(variantPath(storagePath, w))} ${w}w`).join(", ");
}

/** حجم مقترح للصورة المعروضة في البطاقات */
export function cardImageUrl(
  storagePath: string,
  width = 800,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _format: ImageFormat = "webp"
) {
  return imageUrl(storagePath, { width });
}

/** رابط عالي الجودة للنافذة المضيئة Lightbox */
export function fullImageUrl(storagePath: string) {
  return imageUrl(storagePath, { width: 1920 });
}

/** رابط الأصل (JPEG) — لمعاينات المشاركة Open Graph */
export function originalImageUrl(storagePath: string) {
  return storagePath ? publicUrl(storagePath) : "";
}

/** نسبة العرض إلى الارتفاع من القيم المخزنة */
export function aspectRatio(width: number | null, height: number | null): string {
  if (!width || !height) return "4 / 5";
  return `${width} / ${height}`;
}

/** رابط الصورة الشخصية للمصور (مع صورة افتراضية محلية عند عدم الرفع) */
export function portraitUrl(portraitPath: string | null | undefined, width = 1280): string {
  if (portraitPath) return imageUrl(portraitPath, { width });
  return "/images/portrait.jpg";
}
