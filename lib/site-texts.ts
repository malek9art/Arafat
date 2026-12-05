/**
 * نصوص الموقع القابلة للتعديل من لوحة التحكم ← «نصوص الموقع».
 * كل حقل مرتبط بمفتاح في القاموس (lib/i18n-dict.ts)؛ القيمة الافتراضية
 * تبقى في الكود، والتعديل يُحفظ في profiles.site_texts.
 */

export interface SiteTextField {
  key: string;
  label: string;
  /** حقل متعدد الأسطر */
  long?: boolean;
}

export interface SiteTextGroup {
  id: string;
  title: string;
  /** مكان ظهور القسم في الموقع */
  where: string;
  hint?: string;
  fields: SiteTextField[];
}

export const SITE_TEXT_MAX = 1000;

export const SITE_TEXT_GROUPS: SiteTextGroup[] = [
  {
    id: "hero",
    title: "الواجهة الرئيسية",
    where: "أعلى الصفحة الرئيسية",
    hint: "الاسم، المسمى المهني (مثل «مصور فيديو»)، العنوان، الوصف وصور الخلفية تُعدَّل من «محتوى الموقع». النصوص هنا تُستخدم عندما تكون تلك الحقول فارغة.",
    fields: [
      { key: "hero.kicker", label: "المسمى فوق الاسم (عند عدم تعبئة المسمى المهني)" },
      { key: "hero.statement", label: "الوصف تحت الاسم (عند عدم تعبئة وصف الواجهة)", long: true },
      { key: "hero.role", label: "سطر المجالات (عند عدم تعبئة عنوان الواجهة)" },
      { key: "hero.cta1", label: "زر استعراض الأعمال" },
      { key: "hero.cta2", label: "زر الحجز" },
    ],
  },
  {
    id: "services",
    title: "الخدمات",
    where: "الصفحة الرئيسية — قسم الخدمات الأربع",
    fields: [
      { key: "services.kicker", label: "العنوان الصغير" },
      { key: "services.title", label: "عنوان القسم" },
      { key: "services.intro", label: "مقدمة القسم", long: true },
      { key: "s.events.name", label: "الخدمة 1 — الاسم (الفعاليات)" },
      { key: "s.events.desc", label: "الخدمة 1 — الوصف", long: true },
      { key: "s.bts.name", label: "الخدمة 2 — الاسم (الكواليس)" },
      { key: "s.bts.desc", label: "الخدمة 2 — الوصف", long: true },
      { key: "s.celebrations.name", label: "الخدمة 3 — الاسم (الاحتفالات)" },
      { key: "s.celebrations.desc", label: "الخدمة 3 — الوصف", long: true },
      { key: "s.conferences.name", label: "الخدمة 4 — الاسم (المؤتمرات)" },
      { key: "s.conferences.desc", label: "الخدمة 4 — الوصف", long: true },
    ],
  },
  {
    id: "featured",
    title: "معرض الأعمال المختارة",
    where: "الصفحة الرئيسية — المعرض",
    fields: [
      { key: "feat.kicker", label: "العنوان الصغير" },
      { key: "feat.title", label: "عنوان القسم" },
      { key: "feat.intro", label: "مقدمة القسم", long: true },
      { key: "feat.viewAll", label: "زر المعرض الكامل" },
      { key: "feat.empty", label: "رسالة عدم وجود أعمال" },
    ],
  },
  {
    id: "about",
    title: "قسم «عن المصور» في الرئيسية",
    where: "الصفحة الرئيسية — بجانب الصورة الشخصية",
    hint: "النص الأساسي لهذا القسم هو «مقدمة الصفحة الرئيسية» في «محتوى الموقع».",
    fields: [
      { key: "about.title", label: "عنوان القسم (كان «قصة الضوء»)" },
      { key: "about.kicker", label: "العنوان الصغير" },
      { key: "about.intro", label: "النص البديل (عند عدم تعبئة المقدمة)", long: true },
      { key: "about.cta", label: "رابط «معرفة المزيد»" },
    ],
  },
  {
    id: "booking",
    title: "خطوات الحجز",
    where: "الصفحة الرئيسية — كيف نعمل",
    fields: [
      { key: "book.kicker", label: "العنوان الصغير" },
      { key: "book.title", label: "عنوان القسم" },
      { key: "book.1.name", label: "الخطوة 1 — العنوان" },
      { key: "book.1.desc", label: "الخطوة 1 — الوصف", long: true },
      { key: "book.2.name", label: "الخطوة 2 — العنوان" },
      { key: "book.2.desc", label: "الخطوة 2 — الوصف", long: true },
      { key: "book.3.name", label: "الخطوة 3 — العنوان" },
      { key: "book.3.desc", label: "الخطوة 3 — الوصف", long: true },
      { key: "book.4.name", label: "الخطوة 4 — العنوان" },
      { key: "book.4.desc", label: "الخطوة 4 — الوصف", long: true },
    ],
  },
  {
    id: "testimonials",
    title: "آراء العملاء",
    where: "الصفحة الرئيسية — الآراء ونموذج إضافة رأي",
    fields: [
      { key: "testi.kicker", label: "العنوان الصغير" },
      { key: "testi.title", label: "عنوان القسم" },
      { key: "testi.add", label: "زر إضافة رأي" },
      { key: "testi.empty", label: "رسالة عدم وجود آراء", long: true },
      { key: "testi.formTitle", label: "عنوان نموذج الرأي" },
      { key: "testi.formSub", label: "وصف نموذج الرأي", long: true },
      { key: "testi.messagePh", label: "النص الإرشادي داخل خانة الرأي" },
      { key: "testi.thanks", label: "رسالة الشكر بعد الإرسال" },
    ],
  },
  {
    id: "cta",
    title: "دعوة التواصل",
    where: "أسفل الصفحة الرئيسية",
    fields: [
      { key: "cta.title", label: "العنوان" },
      { key: "cta.desc", label: "الوصف", long: true },
    ],
  },
  {
    id: "portfolio",
    title: "صفحة الأعمال وصفحات المشاريع",
    where: "/portfolio",
    fields: [
      { key: "portfolio.kicker", label: "العنوان الصغير" },
      { key: "portfolio.title", label: "عنوان الصفحة" },
      { key: "portfolio.intro", label: "مقدمة الصفحة", long: true },
      { key: "project.ctaKicker", label: "صفحة المشروع — سؤال الدعوة" },
      { key: "project.ctaTitle", label: "صفحة المشروع — عنوان الدعوة" },
      { key: "portfolio.projectCta", label: "صفحة المشروع — نص الدعوة" },
    ],
  },
  {
    id: "aboutPage",
    title: "صفحة «عن المصور»",
    where: "/about",
    hint: "النبذة والفلسفة وأنواع التصوير والخبرات نفسها تُعدَّل من «محتوى الموقع».",
    fields: [
      { key: "aboutPage.kicker", label: "العنوان الصغير فوق الاسم" },
      { key: "aboutPage.philosophyKicker", label: "قسم الفلسفة — العنوان الصغير" },
      { key: "aboutPage.philosophyTitle", label: "قسم الفلسفة — العنوان" },
      { key: "aboutPage.servicesKicker", label: "قسم أنواع التصوير — العنوان الصغير" },
      { key: "aboutPage.servicesTitle", label: "قسم أنواع التصوير — العنوان" },
      { key: "aboutPage.expKicker", label: "قسم الخبرات — العنوان الصغير" },
      { key: "aboutPage.expTitle", label: "قسم الخبرات — العنوان" },
      { key: "aboutPage.linksKicker", label: "قسم الروابط — العنوان الصغير" },
      { key: "aboutPage.linksTitle", label: "قسم الروابط — العنوان" },
      { key: "aboutPage.ctaTitle", label: "الدعوة — العنوان" },
      { key: "aboutPage.ctaDesc", label: "الدعوة — الوصف", long: true },
      { key: "aboutPage.ctaButton", label: "زر «ابدأ مشروعك»" },
    ],
  },
  {
    id: "contactPage",
    title: "صفحة التواصل ونموذج الحجز",
    where: "/contact",
    fields: [
      { key: "contactPage.kicker", label: "العنوان الصغير" },
      { key: "contactPage.title", label: "عنوان الصفحة" },
      { key: "contactPage.intro", label: "مقدمة الصفحة", long: true },
      { key: "contactPage.details", label: "عنوان بطاقة بيانات التواصل" },
      { key: "contact.whatsappCta", label: "زر واتساب — العنوان" },
      { key: "contact.whatsappCtaSub", label: "زر واتساب — الوصف" },
      { key: "form.messagePlaceholder", label: "النص الإرشادي داخل خانة الرسالة" },
      { key: "form.submit", label: "زر الإرسال" },
      { key: "form.privacy", label: "ملاحظة الخصوصية" },
      { key: "form.successTitle", label: "رسالة النجاح — العنوان" },
      { key: "form.successBody", label: "رسالة النجاح — النص", long: true },
      { key: "et.events", label: "نوع المناسبة 1" },
      { key: "et.bts", label: "نوع المناسبة 2" },
      { key: "et.celebrations", label: "نوع المناسبة 3" },
      { key: "et.conferences", label: "نوع المناسبة 4" },
      { key: "et.other", label: "نوع المناسبة «أخرى»" },
    ],
  },
  {
    id: "nav",
    title: "القائمة والتذييل",
    where: "أعلى وأسفل كل الصفحات",
    hint: "نص التذييل الأساسي هو «العبارة المختصرة» في «محتوى الموقع».",
    fields: [
      { key: "nav.home", label: "القائمة — الرئيسية" },
      { key: "nav.work", label: "القائمة — الأعمال" },
      { key: "nav.about", label: "القائمة — عن المصور" },
      { key: "nav.contact", label: "القائمة — تواصل" },
      { key: "nav.book", label: "زر الحجز في القائمة" },
      { key: "mobile.book", label: "زر الحجز السفلي في الجوال" },
      { key: "footer.tagline", label: "وصف التذييل (عند عدم تعبئة العبارة المختصرة)", long: true },
      { key: "footer.designed", label: "السطر الختامي في التذييل" },
    ],
  },
];

export const SITE_TEXT_KEYS = new Set(SITE_TEXT_GROUPS.flatMap((g) => g.fields.map((f) => f.key)));
