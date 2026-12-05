import { z } from "zod";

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
  professional_title: z.string().trim().min(1).max(100),
  tagline: z.string().trim().max(300).optional().or(z.literal("")),
  intro_home: z.string().trim().max(500).optional().or(z.literal("")),
  bio: z.string().trim().max(4000).optional().or(z.literal("")),
  philosophy: z.string().trim().max(4000).optional().or(z.literal("")),
  services: z.array(z.string().trim().max(60)).max(20).default([]),
  experience: z.array(z.string().trim().max(200)).max(20).default([]),
  contact_email: z.string().trim().email("بريد غير صحيح").max(120).optional().or(z.literal("")),
  contact_phone: z.string().trim().max(30).optional().or(z.literal("")),
  whatsapp_url: z.string().trim().max(300).optional().or(z.literal("")),
  hero_title: z.string().trim().max(200).optional().or(z.literal("")),
  hero_subtitle: z.string().trim().max(500).optional().or(z.literal("")),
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
