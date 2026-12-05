/** أسماء ملفات النسخ المتجاوبة للصور (مشترك بين الخادم والمتصفح) */

export const VARIANT_WIDTHS = [640, 1280, 1920] as const;
export type VariantWidth = (typeof VARIANT_WIDTHS)[number];

const MARK = /\.r\.jpg$/i;

/** هل رُفعت هذه الصورة مع نسخ متجاوبة؟ */
export function hasVariants(storagePath: string): boolean {
  return MARK.test(storagePath);
}

export function variantPath(storagePath: string, width: VariantWidth | number): string {
  return storagePath.replace(MARK, `.r.${width}.webp`);
}

/** كل الملفات المرتبطة بصورة (الأصل + النسخ) — للحذف */
export function allStoragePaths(storagePath: string): string[] {
  if (!storagePath) return [];
  if (!hasVariants(storagePath)) return [storagePath];
  return [storagePath, ...VARIANT_WIDTHS.map((w) => variantPath(storagePath, w))];
}
