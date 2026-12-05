import { z } from "zod";

import { PROFILE_LIMITS } from "./limits";

/* ------------------------------------------------------------------
 * رسائل التحقق بالعربية (بدل رسائل zod الإنجليزية الافتراضية)
 * ------------------------------------------------------------------ */
const arabicErrorMap: z.ZodErrorMap = (issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.too_big:
      if (issue.type === "string")
        return { message: `النص طويل جدًا — الحد الأقصى ${issue.maximum} حرفًا.` };
      if (issue.type === "array")
        return { message: `عدد العناصر كبير — الحد الأقصى ${issue.maximum}.` };
      if (issue.type === "number") return { message: `القيمة يجب ألا تتجاوز ${issue.maximum}.` };
      break;
    case z.ZodIssueCode.too_small:
      if (issue.type === "string")
        return {
          message:
            Number(issue.minimum) <= 1 || ctx.data === ""
              ? "هذا الحقل مطلوب."
              : `النص قصير جدًا — الحد الأدنى ${issue.minimum} أحرف.`,
        };
      if (issue.type === "array") return { message: `يجب إضافة ${issue.minimum} عنصر على الأقل.` };
      if (issue.type === "number") return { message: `القيمة يجب ألا تقل عن ${issue.minimum}.` };
      break;
    case z.ZodIssueCode.invalid_string:
      if (issue.validation === "email") return { message: "بريد إلكتروني غير صحيح." };
      if (issue.validation === "url") return { message: "رابط غير صحيح." };
      if (issue.validation === "uuid") return { message: "معرّف غير صحيح." };
      if (issue.validation === "regex") return { message: "صيغة غير صحيحة." };
      return { message: "قيمة غير صحيحة." };
    case z.ZodIssueCode.invalid_type:
      if (issue.received === "undefined" || issue.received === "null") return { message: "هذا الحقل مطلوب." };
      return { message: "قيمة غير صحيحة." };
    case z.ZodIssueCode.invalid_enum_value:
      return { message: "اختيار غير صحيح." };
    case z.ZodIssueCode.invalid_date:
      return { message: "تاريخ غير صحيح." };
  }
  return { message: ctx.defaultError };
};
z.setErrorMap(arabicErrorMap);

/**
 * تحويل خطأ التحقق إلى رسالة عربية واضحة تحدّد الحقل (والسطر في القوائم).
 * يُرجع أيضًا اسم الحقل ليتمكّن النموذج من التمرير إليه.
 */
export function describeValidationError(
  error: z.ZodError,
  labels: Record<string, string> = {}
): { error: string; field?: string } {
  const issue = error.issues[0];
  if (!issue) return { error: "يرجى مراجعة الحقول." };
  const field = issue.path[0] !== undefined ? String(issue.path[0]) : undefined;
  const label = field ? labels[field] : undefined;
  const line = typeof issue.path[1] === "number" ? ` (السطر ${issue.path[1] + 1})` : "";
  return { error: label ? `«${label}»${line}: ${issue.message}` : issue.message, field };
}

/* ------------------------- نموذج التواصل ------------------------- */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "يرجى إدخال اسم قصير").max(80),
  // البريد اختياري: كثير من العملاء يفضّلون التواصل بالجوال/واتساب
  email: z.string().trim().email("بريد إلكتروني غير صحيح").max(120).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v.replace(/[^\d]/g, "").length >= 8, "يرجى إدخال رقم جوال صحيح"),
  service_type: z.string().trim().max(60).optional().or(z.literal("")),
  event_date: z
    .string()
    .trim()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "تاريخ غير صحيح")
    .optional()
    .or(z.literal("")),
  event_location: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(10, "الرسالة قصيرة جدًا").max(2000),
  // حماية من الرسائل المزعجة: يجب أن يبقى هذا الحقل فارغًا
  website: z.string().optional().default(""),
});
export type ContactInput = z.infer<typeof contactSchema>;

/* ------------------------- مشروع ------------------------- */
export const projectSchema = z.object({
  title: z.string().trim().min(2, "عنوان المشروع مطلوب").max(150),
  slug: z.string().trim().min(1).max(150).optional().or(z.literal("")),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  category_id: z.string().uuid().nullable().optional().or(z.literal("")),
  project_date: z.string().optional().or(z.literal("")),
  status: z.enum(["published", "draft"]),
  sort_order: z.coerce.number().int().min(0).max(10000).default(0),
});
export type ProjectInput = z.infer<typeof projectSchema>;

/* ------------------------- صورة ------------------------- */
export const imageMetaSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().max(150).optional().or(z.literal("")),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  alt_text: z.string().trim().max(200).optional().or(z.literal("")),
});

/* ------------------------- تصنيف ------------------------- */
export const categorySchema = z.object({
  name: z.string().trim().min(2, "اسم التصنيف مطلوب").max(80),
  slug: z.string().trim().min(1).max(80).optional().or(z.literal("")),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  sort_order: z.coerce.number().int().min(0).max(10000).default(0),
});

/* ------------------------- رابط اجتماعي ------------------------- */
export const socialSchema = z.object({
  platform: z.string().trim().min(1, "اسم المنصة مطلوب").max(40),
  url: z.string().trim().url("رابط غير صحيح").max(300),
  sort_order: z.coerce.number().int().min(0).max(10000).default(0),
});

/* ------------------------- إعدادات الموقع ------------------------- */

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  professional_title: z.string().trim().min(1).max(150),
  tagline: z.string().trim().max(300).optional().or(z.literal("")),
  intro_home: z.string().trim().max(1000).optional().or(z.literal("")),
  bio: z.string().trim().max(6000).optional().or(z.literal("")),
  philosophy: z.string().trim().max(6000).optional().or(z.literal("")),
  services: z.array(z.string().trim().max(PROFILE_LIMITS.serviceLine)).max(PROFILE_LIMITS.services).default([]),
  experience: z.array(z.string().trim().max(PROFILE_LIMITS.experienceLine)).max(PROFILE_LIMITS.experience).default([]),
  contact_email: z.string().trim().email("بريد غير صحيح").max(120).optional().or(z.literal("")),
  contact_phone: z.string().trim().max(30).optional().or(z.literal("")),
  whatsapp_url: z.string().trim().max(300).optional().or(z.literal("")),
  hero_title: z.string().trim().max(200).optional().or(z.literal("")),
  hero_subtitle: z.string().trim().max(800).optional().or(z.literal("")),
  hero_images: z.array(z.string().trim().max(200)).max(12).default([]),
});
export type ProfileInput = z.infer<typeof profileSchema>;

/* ------------------------- رأي عميل ------------------------- */
export const testimonialSchema = z.object({
  name: z.string().trim().min(2, "يرجى كتابة اسمك (حرفان على الأقل).").max(80, "الاسم طويل جدًا."),
  event_type: z.string().trim().max(60).optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1, "اختر التقييم.").max(5),
  message: z
    .string()
    .trim()
    .min(10, "اكتب رأيك في 10 أحرف على الأقل.")
    .max(1200, "الرأي طويل جدًا (الحد 1200 حرف)."),
  // حماية من الرسائل المزعجة: يجب أن يبقى فارغًا
  website: z.string().optional().default(""),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;
