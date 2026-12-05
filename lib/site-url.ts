/**
 * عنوان الموقع العام (للروابط المطلقة: خريطة الموقع، Open Graph، robots).
 * الأولوية: NEXT_PUBLIC_SITE_URL ← نطاق الإنتاج الذي يوفّره Vercel تلقائيًا
 * (يشمل النطاق المخصّص عند ربطه) ← لا شيء.
 */
export function getSiteUrl(): string | undefined {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return undefined;
}
